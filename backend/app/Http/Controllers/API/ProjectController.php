<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\Project\ProjectFilterRequest;
use App\Http\Requests\Project\ProjectStoreRequest;
use App\Http\Requests\Project\ProjectUpdateRequest;
use App\Http\Resources\ProjectResource;
use App\Http\Resources\TestCaseResource;
use App\Models\Project;
use App\Models\TestCase;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProjectController extends Controller
{
    public function index(ProjectFilterRequest $request)
    {
        $query = Project::query()
            ->with(['client', 'testers'])
            ->withCount(['submissions as openBugs' => fn ($q) => $q->where('status', '!=', 'resolved')])
            ->withCount(['submissions as resolvedBugs' => fn ($q) => $q->where('status', 'resolved')]);

        /** @var \App\Models\User $user */
        $user = $request->user();

        if ($user->hasRole('tester')) {
            $query->whereHas('testers', fn ($builder) => $builder->where('users.id', $user->id));
        } elseif ($user->hasRole('client')) {
            $query->where('client_id', $user->id);
        }

        if ($category = $request->validated('category')) {
            $query->where('category', $category);
        }

        if ($platform = $request->validated('platform')) {
            $query->whereJsonContains('platforms', $platform);
        }

        if ($testingType = $request->validated('testing_type')) {
            $query->whereJsonContains('testing_types', $testingType);
        }

        if ($status = $request->validated('status')) {
            $query->where('status', $status);
        }

        if ($search = $request->validated('search')) {
            $query->where(fn ($builder) => $builder
                ->where('title', 'like', "%{$search}%")
                ->orWhere('description', 'like', "%{$search}%"));
        }

        $projects = $query->paginate($request->validated('limit') ?? 15);

        return ProjectResource::collection($projects);
    }

    public function store(ProjectStoreRequest $request): ProjectResource
    {
        $validated = $request->validated();

        /** @var \App\Models\User $user */
        $user = $request->user();

        $project = null;

        DB::transaction(function () use (&$project, $validated, $user): void {
            $project = $user->ownedProjects()->create([
                'title' => $validated['title'],
                'description' => $validated['description'],
                'category' => $validated['category'],
                'platforms' => $validated['platforms'],
                'testing_types' => $validated['testing_types'],
                'reward_per_bug' => $validated['reward_per_bug'],
                'reward_currency' => Str::upper($validated['reward_currency']),
                'start_date' => $validated['start_date'] ?? null,
                'end_date' => $validated['end_date'] ?? null,
                'access_level' => $validated['access_level'],
                'automation_supported' => $validated['automation_supported'] ?? false,
                'requirements' => $validated['requirements'] ?? [],
                'tags' => $validated['tags'] ?? [],
                'status' => 'draft',
            ]);

            if (! empty($validated['test_cases'])) {
                $testCases = collect($validated['test_cases'])->map(fn ($testCase) => [
                    'title' => $testCase['title'],
                    'steps' => $testCase['steps'],
                    'expected_result' => $testCase['expected_result'],
                    'priority' => $testCase['priority'] ?? 'medium',
                    'type' => $testCase['type'] ?? 'functional',
                    'environment' => $testCase['environment'] ?? [],
                    'estimated_duration_minutes' => $testCase['estimated_duration_minutes'] ?? null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ])->toArray();

                $project->testCases()->insert($testCases);
                $project->update(['test_cases_count' => count($testCases)]);
            }

            if (! empty($validated['assigned_testers'])) {
                $project->testers()->syncWithPivotValues(
                    $validated['assigned_testers'],
                    ['assigned_at' => now()]
                );
            }
        });

        return new ProjectResource($project->load(['client', 'testers', 'testCases']));
    }

    public function show(Project $project): ProjectResource
    {
        $this->authorize('view', $project);

        return new ProjectResource(
            $project->load([
                'client',
                'testers',
                'testCases',
                'submissions.tester',
            ])
        );
    }

    public function update(ProjectUpdateRequest $request, Project $project): ProjectResource
    {
        $project->update($request->validated());

        return new ProjectResource($project->refresh()->load(['client', 'testers', 'testCases']));
    }

    public function syncTestCases(Request $request, Project $project)
    {
        $this->authorize('update', $project);

        $data = $request->validate([
            'test_cases' => ['required', 'array'],
            'test_cases.*.id' => ['nullable', 'integer', 'exists:test_cases,id'],
            'test_cases.*.title' => ['required', 'string', 'max:255'],
            'test_cases.*.steps' => ['required', 'array', 'min:1'],
            'test_cases.*.expected_result' => ['required', 'string'],
            'test_cases.*.priority' => ['nullable', 'string'],
            'test_cases.*.type' => ['nullable', 'string'],
            'test_cases.*.environment' => ['nullable', 'array'],
            'test_cases.*.estimated_duration_minutes' => ['nullable', 'integer', 'min:1'],
        ]);

        $existingIds = [];

        DB::transaction(function () use ($data, $project, &$existingIds): void {
            foreach ($data['test_cases'] as $testCaseData) {
                if (! empty($testCaseData['id'])) {
                    /** @var TestCase $testCase */
                    $testCase = $project->testCases()->findOrFail($testCaseData['id']);
                    $testCase->update($testCaseData);
                    $existingIds[] = $testCase->id;
                } else {
                    $new = $project->testCases()->create($testCaseData);
                    $existingIds[] = $new->id;
                }
            }

            $project->testCases()
                ->whereNotIn('id', $existingIds)
                ->delete();

            $project->update(['test_cases_count' => $project->testCases()->count()]);
        });

        return TestCaseResource::collection($project->load('testCases')->testCases);
    }

    public function assignTesters(Request $request, Project $project): ProjectResource
    {
        $this->authorize('update', $project);

        $data = $request->validate([
            'tester_ids' => ['required', 'array', 'min:1'],
            'tester_ids.*' => ['integer', 'exists:users,id'],
        ]);

        $project->testers()->syncWithPivotValues(
            $data['tester_ids'],
            ['assigned_at' => now()]
        );

        return new ProjectResource($project->load(['client', 'testers']));
    }
}

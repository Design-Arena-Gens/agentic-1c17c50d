<?php

namespace App\Http\Controllers\API;

use App\Events\TestCaseSubmissionCreated;
use App\Http\Controllers\Controller;
use App\Http\Requests\TestCase\TestCaseSubmissionRequest;
use App\Http\Resources\TestCaseSubmissionResource;
use App\Models\Project;
use App\Models\TestCaseSubmission;
use App\Models\User;
use App\Notifications\NewTestCaseSubmission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;

class TestCaseSubmissionController extends Controller
{
    public function index(Request $request)
    {
        $query = TestCaseSubmission::query()->with(['project', 'tester', 'testCase']);

        /** @var \App\Models\User $authUser */
        $authUser = $request->user();

        if ($authUser->hasRole('tester')) {
            $query->where('tester_id', $authUser->id);
        } elseif ($authUser->hasRole('client')) {
            $query->whereHas('project', fn ($builder) => $builder->where('client_id', $authUser->id));
        }

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($projectId = $request->query('project_id')) {
            $query->where('project_id', $projectId);
        }

        if ($testerId = $request->query('tester_id')) {
            $query->where('tester_id', $testerId);
        }

        $this->authorize('viewAny', TestCaseSubmission::class);

        return TestCaseSubmissionResource::collection(
            $query->orderByDesc('created_at')->paginate($request->query('limit', 15))
        );
    }

    public function store(TestCaseSubmissionRequest $request): TestCaseSubmissionResource
    {
        /** @var \App\Models\User $tester */
        $tester = $request->user();

        $submission = DB::transaction(function () use ($tester, $request) {
            return $tester->testCaseSubmissions()->create($request->validated());
        });

        $submission->load(['project.client', 'tester', 'testCase']);

        TestCaseSubmissionCreated::dispatch($submission);

        $notifiables = User::role('admin')->get()->push($submission->project->client)->unique('id');
        Notification::send($notifiables, new NewTestCaseSubmission($submission));

        return new TestCaseSubmissionResource($submission);
    }

    public function updateStatus(Request $request, TestCaseSubmission $testCaseSubmission): TestCaseSubmissionResource
    {
        $this->authorize('update', $testCaseSubmission);

        $data = $request->validate([
            'status' => ['required', 'string', 'in:pending,accepted,rejected,resolved,needs-info'],
            'rejection_reason' => ['nullable', 'string'],
            'awarded_amount' => ['nullable', 'numeric', 'min:0'],
        ]);

        $testCaseSubmission->update($data);

        if (isset($data['awarded_amount']) && $data['awarded_amount'] > 0) {
            $project = Project::find($testCaseSubmission->project_id);
            $project?->payments()->create([
                'recipient_id' => $testCaseSubmission->tester_id,
                'amount' => $data['awarded_amount'],
                'currency' => $project?->reward_currency ?? 'USD',
                'status' => 'pending',
                'reference' => 'PAY-' . now()->format('YmdHis') . '-' . $testCaseSubmission->id,
            ]);
        }

        return new TestCaseSubmissionResource($testCaseSubmission->fresh()->load(['project', 'tester', 'testCase']));
    }
}

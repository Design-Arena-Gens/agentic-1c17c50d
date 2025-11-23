<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\PaymentResource;
use App\Http\Resources\ProjectResource;
use App\Http\Resources\TestCaseSubmissionResource;
use App\Models\Payment;
use App\Models\Project;
use App\Models\TestCaseSubmission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        /** @var \App\Models\User $user */
        $user = $request->user();

        if ($user->hasRole('admin')) {
            return $this->adminDashboard();
        }

        if ($user->hasRole('client')) {
            return $this->clientDashboard($user);
        }

        return $this->testerDashboard($user);
    }

    protected function adminDashboard(): JsonResponse
    {
        $totals = [
            'projects' => Project::count(),
            'testers' => \App\Models\User::role('tester')->count(),
            'clients' => \App\Models\User::role('client')->count(),
            'openSubmissions' => TestCaseSubmission::where('status', 'pending')->count(),
            'pendingPayments' => Payment::where('status', 'pending')->sum('amount'),
        ];

        $recentProjects = ProjectResource::collection(
            Project::latest()->with(['client'])->limit(5)->get()
        );

        $recentSubmissions = TestCaseSubmissionResource::collection(
            TestCaseSubmission::latest()->with(['tester', 'project'])->limit(5)->get()
        );

        return response()->json([
            'totals' => $totals,
            'recentProjects' => $recentProjects,
            'recentSubmissions' => $recentSubmissions,
        ]);
    }

    protected function clientDashboard(\App\Models\User $client): JsonResponse
    {
        $projects = $client->ownedProjects()->withCount([
            'submissions as pending_submissions' => fn ($q) => $q->where('status', 'pending'),
            'submissions as resolved_submissions' => fn ($q) => $q->where('status', 'resolved'),
        ])->get();

        $outstandingPayments = PaymentResource::collection(
            Payment::where('status', 'pending')
                ->whereIn('project_id', $projects->pluck('id'))
                ->with(['project', 'recipient'])
                ->get()
        );

        return response()->json([
            'projects' => ProjectResource::collection(
                $projects->load(['testers'])
            ),
            'outstandingPayments' => $outstandingPayments,
        ]);
    }

    protected function testerDashboard(\App\Models\User $tester): JsonResponse
    {
        $assignedProjects = ProjectResource::collection(
            $tester->assignedProjects()->with('client')->get()
        );

        $submissions = TestCaseSubmissionResource::collection(
            $tester->testCaseSubmissions()->with(['project'])->latest()->limit(10)->get()
        );

        $earnings = [
            'lifetime' => $tester->payments()->where('status', 'paid')->sum('amount'),
            'pending' => $tester->payments()->where('status', 'pending')->sum('amount'),
            'last30Days' => $tester->payments()->where('status', 'paid')->where('paid_at', '>=', now()->subDays(30))->sum('amount'),
        ];

        return response()->json([
            'assignedProjects' => $assignedProjects,
            'recentSubmissions' => $submissions,
            'earnings' => $earnings,
        ]);
    }
}

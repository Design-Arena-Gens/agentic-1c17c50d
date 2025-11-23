<?php

namespace App\Policies;

use App\Models\TestCaseSubmission;
use App\Models\User;

class TestCaseSubmissionPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'client', 'tester']);
    }

    public function view(User $user, TestCaseSubmission $submission): bool
    {
        return $user->hasRole('admin')
            || $submission->tester_id === $user->id
            || $submission->project->client_id === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['tester', 'admin']);
    }

    public function update(User $user, TestCaseSubmission $submission): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($user->hasRole('tester')) {
            return $submission->tester_id === $user->id;
        }

        if ($user->hasRole('client')) {
            return $submission->project->client_id === $user->id;
        }

        return false;
    }
}

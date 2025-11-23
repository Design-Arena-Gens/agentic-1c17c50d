<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;

class ProjectPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'tester', 'client']);
    }

    public function view(User $user, Project $project): bool
    {
        return $user->hasRole('admin')
            || $project->client_id === $user->id
            || $project->testers->contains($user);
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['client', 'admin']);
    }

    public function update(User $user, Project $project): bool
    {
        return $user->hasRole('admin') || $project->client_id === $user->id;
    }

    public function delete(User $user, Project $project): bool
    {
        return $this->update($user, $project);
    }
}

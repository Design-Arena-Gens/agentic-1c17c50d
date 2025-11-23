<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function view(User $authUser, User $user): bool
    {
        return $authUser->id === $user->id || $authUser->hasRole('admin');
    }

    public function update(User $authUser, User $user): bool
    {
        return $this->view($authUser, $user);
    }
}

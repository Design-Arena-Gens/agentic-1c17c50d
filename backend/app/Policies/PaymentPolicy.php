<?php

namespace App\Policies;

use App\Models\Payment;
use App\Models\User;

class PaymentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'client', 'tester']);
    }

    public function view(User $user, Payment $payment): bool
    {
        return $user->hasRole('admin')
            || $payment->recipient_id === $user->id
            || $payment->project->client_id === $user->id;
    }

    public function update(User $user, Payment $payment): bool
    {
        return $user->hasAnyRole(['admin', 'client'])
            && $payment->project->client_id === $user->id;
    }
}

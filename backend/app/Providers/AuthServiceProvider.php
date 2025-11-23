<?php

namespace App\Providers;

use App\Models\Payment;
use App\Models\Project;
use App\Models\TestCaseSubmission;
use App\Models\User;
use App\Policies\PaymentPolicy;
use App\Policies\ProjectPolicy;
use App\Policies\TestCaseSubmissionPolicy;
use App\Policies\UserPolicy;
use Illuminate\Support\Facades\Gate;
use Laravel\Passport\Passport;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The model to policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        Project::class => ProjectPolicy::class,
        User::class => UserPolicy::class,
        Payment::class => PaymentPolicy::class,
        TestCaseSubmission::class => TestCaseSubmissionPolicy::class,
    ];

    /**
     * Register any authentication / authorization services.
     */
    public function boot(): void
    {
        $this->registerPolicies();

        Passport::routes();

        Passport::tokensExpireIn(now()->addHours(12));
        Passport::refreshTokensExpireIn(now()->addDays(14));
        Passport::personalAccessTokensExpireIn(now()->addMonths(3));

        Gate::define('access-admin-dashboard', fn ($user) => $user->hasRole('admin'));
        Gate::define('access-tester-dashboard', fn ($user) => $user->hasRole('tester'));
        Gate::define('access-client-dashboard', fn ($user) => $user->hasRole('client'));
    }
}

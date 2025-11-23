<?php

namespace Database\Seeders;

use App\Models\Payment;
use App\Models\Project;
use App\Models\TestCase;
use App\Models\TestCaseSubmission;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Collection;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedRolesAndPermissions();

        $admin = User::factory()
            ->admin()
            ->create([
                'name' => 'Administrator',
                'email' => 'admin@crowdtest.dev',
            ]);
        $admin->assignRole('admin');

        $client = User::factory()
            ->client()
            ->create([
                'name' => 'Acme Product Team',
                'email' => 'client@crowdtest.dev',
            ]);
        $client->assignRole('client');

        $testers = User::factory()
            ->count(10)
            ->tester()
            ->sequence(fn ($sequence) => [
                'name' => 'Tester ' . ($sequence->index + 1),
                'email' => "tester{$sequence->index + 1}@crowdtest.dev",
            ])
            ->create();

        $testers->each(fn (User $tester) => $tester->assignRole('tester'));

        $projects = Project::factory()
            ->count(3)
            ->state(fn () => ['client_id' => $client->id, 'status' => 'active'])
            ->create();

        $projects->each(function (Project $project) use ($testers): void {
            $assignedTesters = $testers->random(5);
            $project->testers()->attach(
                $assignedTesters->pluck('id'),
                ['assigned_at' => now()]
            );

            $cases = TestCase::factory()
                ->count(8)
                ->for($project)
                ->create();

            $cases->each(function (TestCase $testCase) use ($project, $assignedTesters): void {
                $submissionCount = rand(1, 3);
                Collection::times($submissionCount, function () use ($testCase, $project, $assignedTesters): void {
                    $tester = $assignedTesters->random();

                    $submission = TestCaseSubmission::factory()
                        ->for($project)
                        ->for($tester, 'tester')
                        ->for($testCase)
                        ->state(fn () => [
                            'status' => fake()->randomElement(['pending', 'accepted', 'resolved']),
                            'awarded_amount' => fake()->randomFloat(2, 0, 200),
                        ])
                        ->create();

                    if ($submission->awarded_amount > 0) {
                        Payment::factory()
                            ->for($project)
                            ->for($tester, 'recipient')
                            ->state([
                                'amount' => $submission->awarded_amount,
                                'status' => fake()->randomElement(['pending', 'paid']),
                            ])
                            ->create();
                    }
                });
            });
        });
    }

    protected function seedRolesAndPermissions(): void
    {
        $roles = ['admin', 'client', 'tester'];
        $permissions = [
            'manage projects',
            'assign testers',
            'review submissions',
            'manage payments',
            'submit bugs',
            'view analytics',
        ];

        collect($roles)->each(fn (string $role) => Role::firstOrCreate(
            ['name' => $role, 'guard_name' => 'api']
        ));

        collect($permissions)->each(fn (string $permission) => Permission::firstOrCreate(
            ['name' => $permission, 'guard_name' => 'api']
        ));

        Role::findByName('admin')->givePermissionTo($permissions);
        Role::findByName('client')->givePermissionTo([
            'manage projects',
            'assign testers',
            'review submissions',
            'manage payments',
            'view analytics',
        ]);
        Role::findByName('tester')->givePermissionTo([
            'submit bugs',
        ]);
    }
}

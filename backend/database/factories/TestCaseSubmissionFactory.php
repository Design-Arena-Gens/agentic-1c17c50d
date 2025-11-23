<?php

namespace Database\Factories;

use App\Models\Project;
use App\Models\TestCase;
use App\Models\TestCaseSubmission;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<TestCaseSubmission>
 */
class TestCaseSubmissionFactory extends Factory
{
    protected $model = TestCaseSubmission::class;

    public function definition(): array
    {
        return [
            'project_id' => Project::factory(),
            'test_case_id' => TestCase::factory(),
            'tester_id' => User::factory(),
            'title' => $this->faker->sentence(4),
            'summary' => $this->faker->paragraph(),
            'steps_to_reproduce' => $this->faker->sentences(4),
            'expected_result' => $this->faker->sentence(),
            'actual_result' => $this->faker->sentence(),
            'severity' => $this->faker->randomElement(['low', 'medium', 'high', 'critical']),
            'status' => $this->faker->randomElement(['pending', 'accepted', 'rejected', 'resolved']),
            'reference_code' => Str::upper(Str::random(10)),
            'attachments' => [
                [
                    'name' => 'screenshot.png',
                    'url' => $this->faker->imageUrl(),
                ],
            ],
            'environment' => [
                'device' => $this->faker->randomElement(['Pixel 7', 'iPhone 15', 'Galaxy S23']),
                'osVersion' => $this->faker->randomElement(['iOS 17', 'Android 14']),
            ],
            'awarded_amount' => $this->faker->randomFloat(2, 0, 100),
        ];
    }
}

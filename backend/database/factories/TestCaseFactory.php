<?php

namespace Database\Factories;

use App\Models\Project;
use App\Models\TestCase;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TestCase>
 */
class TestCaseFactory extends Factory
{
    protected $model = TestCase::class;

    public function definition(): array
    {
        return [
            'project_id' => Project::factory(),
            'title' => 'Verify ' . $this->faker->words(3, true),
            'steps' => $this->faker->sentences(3),
            'expected_result' => $this->faker->sentence(),
            'priority' => $this->faker->randomElement(['low', 'medium', 'high']),
            'type' => $this->faker->randomElement(['functional', 'regression', 'exploratory']),
            'environment' => [
                'os' => $this->faker->randomElement(['iOS', 'Android', 'Windows', 'macOS']),
                'browser' => $this->faker->randomElement(['Chrome', 'Firefox', 'Safari']),
            ],
            'estimated_duration_minutes' => $this->faker->numberBetween(5, 30),
        ];
    }
}

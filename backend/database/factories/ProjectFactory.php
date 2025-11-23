<?php

namespace Database\Factories;

use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    protected $model = Project::class;

    public function definition(): array
    {
        $title = $this->faker->unique()->sentence(3);

        return [
            'client_id' => User::factory(),
            'title' => $title,
            'slug' => Str::slug($title) . '-' . $this->faker->unique()->numberBetween(100, 999),
            'description' => $this->faker->paragraphs(3, true),
            'category' => $this->faker->randomElement(['E-commerce', 'Finance', 'Healthcare', 'Gaming']),
            'platforms' => $this->faker->randomElements(['iOS', 'Android', 'Web', 'Desktop'], 2),
            'testing_types' => $this->faker->randomElements(['Functional', 'Regression', 'Security', 'Localization'], 2),
            'status' => $this->faker->randomElement(['draft', 'active', 'paused', 'completed']),
            'reward_per_bug' => $this->faker->randomFloat(2, 5, 100),
            'reward_currency' => 'USD',
            'start_date' => $this->faker->dateTimeBetween('-30 days', 'now'),
            'end_date' => $this->faker->dateTimeBetween('now', '+30 days'),
            'access_level' => $this->faker->randomElement(['public', 'private', 'invite-only']),
            'automation_supported' => $this->faker->boolean(),
            'requirements' => [
                'devices' => $this->faker->randomElements(['iPhone 14', 'Pixel 7', 'Windows 11'], 2),
                'locales' => $this->faker->randomElements(['en-US', 'en-GB', 'fr-FR', 'de-DE'], 2),
            ],
            'tags' => $this->faker->randomElements(['beta', 'priority', 'payments'], 2),
            'test_cases_count' => $this->faker->numberBetween(5, 25),
        ];
    }
}

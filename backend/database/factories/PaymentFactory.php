<?php

namespace Database\Factories;

use App\Models\Payment;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Payment>
 */
class PaymentFactory extends Factory
{
    protected $model = Payment::class;

    public function definition(): array
    {
        return [
            'project_id' => Project::factory(),
            'recipient_id' => User::factory(),
            'amount' => $this->faker->randomFloat(2, 10, 300),
            'currency' => 'USD',
            'status' => $this->faker->randomElement(['pending', 'processing', 'paid']),
            'reference' => 'PAY-' . Str::upper(Str::random(8)),
            'method' => $this->faker->randomElement(['paypal', 'wise', 'bank-transfer']),
            'paid_at' => $this->faker->boolean(60) ? $this->faker->dateTimeBetween('-30 days', 'now') : null,
            'escrow_released_at' => $this->faker->boolean(50) ? $this->faker->dateTimeBetween('-15 days', 'now') : null,
            'metadata' => [
                'transactionId' => Str::uuid()->toString(),
            ],
        ];
    }
}

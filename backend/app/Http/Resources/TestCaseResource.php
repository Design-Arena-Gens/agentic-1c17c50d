<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\TestCase */
class TestCaseResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'steps' => $this->steps,
            'expectedResult' => $this->expected_result,
            'priority' => $this->priority,
            'type' => $this->type,
            'environment' => $this->environment,
            'estimatedDurationMinutes' => $this->estimated_duration_minutes,
            'createdAt' => $this->created_at?->toIso8601String(),
            'updatedAt' => $this->updated_at?->toIso8601String(),
        ];
    }
}

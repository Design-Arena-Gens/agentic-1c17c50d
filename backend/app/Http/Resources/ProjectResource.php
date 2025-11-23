<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Project */
class ProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'description' => $this->description,
            'category' => $this->category,
            'status' => $this->status,
            'platforms' => $this->platforms,
            'testingTypes' => $this->testing_types,
            'rewardPerBug' => $this->reward_per_bug,
            'rewardCurrency' => $this->reward_currency,
            'startDate' => $this->start_date?->toIso8601String(),
            'endDate' => $this->end_date?->toIso8601String(),
            'accessLevel' => $this->access_level,
            'automationSupported' => $this->automation_supported,
            'requirements' => $this->requirements,
            'tags' => $this->tags,
            'testCasesCount' => $this->test_cases_count,
            'client' => new UserResource($this->whenLoaded('client')),
            'testers' => UserResource::collection($this->whenLoaded('testers')),
            'testCases' => TestCaseResource::collection($this->whenLoaded('testCases')),
            'createdAt' => $this->created_at?->toIso8601String(),
            'updatedAt' => $this->updated_at?->toIso8601String(),
        ];
    }
}

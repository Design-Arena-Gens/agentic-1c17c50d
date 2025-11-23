<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\TestCaseSubmission */
class TestCaseSubmissionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'referenceCode' => $this->reference_code,
            'project' => new ProjectResource($this->whenLoaded('project')),
            'testCase' => new TestCaseResource($this->whenLoaded('testCase')),
            'tester' => new UserResource($this->whenLoaded('tester')),
            'title' => $this->title,
            'summary' => $this->summary,
            'stepsToReproduce' => $this->steps_to_reproduce,
            'expectedResult' => $this->expected_result,
            'actualResult' => $this->actual_result,
            'severity' => $this->severity,
            'status' => $this->status,
            'attachments' => $this->attachments,
            'environment' => $this->environment,
            'awardedAmount' => $this->awarded_amount,
            'rejectionReason' => $this->rejection_reason,
            'reproducedOn' => $this->reproduced_on?->toIso8601String(),
            'createdAt' => $this->created_at?->toIso8601String(),
            'updatedAt' => $this->updated_at?->toIso8601String(),
        ];
    }
}

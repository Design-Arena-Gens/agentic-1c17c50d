<?php

namespace App\Http\Requests\Project;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProjectStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', \App\Models\Project::class) ?? false;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'category' => ['required', 'string', 'max:100'],
            'platforms' => ['required', 'array', 'min:1'],
            'platforms.*' => ['string', 'max:100'],
            'testing_types' => ['required', 'array', 'min:1'],
            'testing_types.*' => ['string', 'max:100'],
            'reward_per_bug' => ['required', 'numeric', 'min:0'],
            'reward_currency' => ['required', 'string', 'size:3'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'access_level' => ['required', Rule::in(['public', 'private', 'invite-only'])],
            'automation_supported' => ['boolean'],
            'requirements' => ['nullable', 'array'],
            'tags' => ['nullable', 'array'],
            'test_cases' => ['nullable', 'array'],
            'test_cases.*.title' => ['required_with:test_cases', 'string', 'max:255'],
            'test_cases.*.steps' => ['required_with:test_cases', 'array', 'min:1'],
            'test_cases.*.expected_result' => ['required_with:test_cases', 'string'],
            'test_cases.*.priority' => ['nullable', 'string', 'max:50'],
            'test_cases.*.type' => ['nullable', 'string', 'max:50'],
            'test_cases.*.environment' => ['nullable', 'array'],
            'test_cases.*.estimated_duration_minutes' => ['nullable', 'integer', 'min:1'],
            'assigned_testers' => ['nullable', 'array'],
            'assigned_testers.*' => ['integer', 'exists:users,id'],
        ];
    }
}

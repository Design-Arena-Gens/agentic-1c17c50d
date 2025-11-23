<?php

namespace App\Http\Requests\Project;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProjectUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('project')) ?? false;
    }

    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'string', 'max:255'],
            'description' => ['sometimes', 'string'],
            'category' => ['sometimes', 'string', 'max:100'],
            'platforms' => ['sometimes', 'array', 'min:1'],
            'platforms.*' => ['string', 'max:100'],
            'testing_types' => ['sometimes', 'array', 'min:1'],
            'testing_types.*' => ['string', 'max:100'],
            'status' => ['sometimes', 'string', Rule::in(['draft', 'active', 'paused', 'completed'])],
            'reward_per_bug' => ['sometimes', 'numeric', 'min:0'],
            'reward_currency' => ['sometimes', 'string', 'size:3'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'access_level' => ['sometimes', Rule::in(['public', 'private', 'invite-only'])],
            'automation_supported' => ['sometimes', 'boolean'],
            'requirements' => ['nullable', 'array'],
            'tags' => ['nullable', 'array'],
        ];
    }
}

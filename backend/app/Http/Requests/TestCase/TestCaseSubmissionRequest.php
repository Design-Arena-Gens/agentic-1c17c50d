<?php

namespace App\Http\Requests\TestCase;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TestCaseSubmissionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAnyRole(['tester', 'admin']) ?? false;
    }

    public function rules(): array
    {
        return [
            'project_id' => ['required', 'integer', 'exists:projects,id'],
            'test_case_id' => ['nullable', 'integer', 'exists:test_cases,id'],
            'title' => ['required', 'string', 'max:255'],
            'summary' => ['required', 'string'],
            'steps_to_reproduce' => ['required', 'array', 'min:1'],
            'steps_to_reproduce.*' => ['string'],
            'expected_result' => ['required', 'string'],
            'actual_result' => ['required', 'string'],
            'severity' => ['required', Rule::in(['low', 'medium', 'high', 'critical'])],
            'attachments' => ['nullable', 'array'],
            'attachments.*.name' => ['required_with:attachments', 'string', 'max:255'],
            'attachments.*.url' => ['required_with:attachments', 'url'],
            'environment' => ['nullable', 'array'],
        ];
    }
}

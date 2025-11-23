<?php

namespace App\Http\Requests\User;

use Illuminate\Foundation\Http\FormRequest;

class ProfileUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->id === $this->route('user')->id;
    }

    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'string', 'max:255'],
            'title' => ['sometimes', 'string', 'max:150'],
            'bio' => ['nullable', 'string'],
            'timezone' => ['nullable', 'string', 'max:100'],
            'avatar_url' => ['nullable', 'url'],
            'settings' => ['nullable', 'array'],
        ];
    }
}

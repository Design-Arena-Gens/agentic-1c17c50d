<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TestCase extends Model
{
    use HasFactory;

    protected $fillable = [
        'project_id',
        'title',
        'steps',
        'expected_result',
        'priority',
        'type',
        'environment',
        'estimated_duration_minutes',
    ];

    protected $casts = [
        'steps' => 'array',
        'environment' => 'array',
        'estimated_duration_minutes' => 'integer',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function submissions(): HasMany
    {
        return $this->hasMany(TestCaseSubmission::class);
    }
}

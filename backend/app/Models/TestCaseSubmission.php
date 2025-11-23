<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TestCaseSubmission extends Model
{
    use HasFactory;

    protected static function booted(): void
    {
        static::creating(function (self $submission): void {
            $submission->reference_code ??= strtoupper(str()->random(10));
        });
    }

    protected $fillable = [
        'project_id',
        'tester_id',
        'test_case_id',
        'title',
        'summary',
        'steps_to_reproduce',
        'expected_result',
        'actual_result',
        'severity',
        'status',
        'reference_code',
        'attachments',
        'environment',
        'rejection_reason',
        'reproduced_on',
        'awarded_amount',
    ];

    protected $casts = [
        'steps_to_reproduce' => 'array',
        'attachments' => 'array',
        'environment' => 'array',
        'reproduced_on' => 'datetime',
        'awarded_amount' => 'decimal:2',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function tester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'tester_id');
    }

    public function testCase(): BelongsTo
    {
        return $this->belongsTo(TestCase::class);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Project extends Model
{
    use HasFactory;

    protected static function booted(): void
    {
        static::creating(function (self $project): void {
            $project->slug = static::generateUniqueSlug($project->title);
        });

        static::updating(function (self $project): void {
            if ($project->isDirty('title')) {
                $project->slug = static::generateUniqueSlug($project->title, $project->id);
            }
        });
    }

    protected $fillable = [
        'client_id',
        'title',
        'slug',
        'description',
        'category',
        'platforms',
        'testing_types',
        'status',
        'reward_per_bug',
        'reward_currency',
        'start_date',
        'end_date',
        'access_level',
        'automation_supported',
        'requirements',
        'tags',
        'test_cases_count',
    ];

    protected $casts = [
        'platforms' => 'array',
        'testing_types' => 'array',
        'start_date' => 'datetime',
        'end_date' => 'datetime',
        'automation_supported' => 'boolean',
        'requirements' => 'array',
        'tags' => 'array',
    ];

    protected function title(): Attribute
    {
        return Attribute::make(
            set: fn (string $value) => $value,
        );
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(User::class, 'client_id');
    }

    public function testers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'project_tester', 'project_id', 'tester_id')
            ->withTimestamps()
            ->withPivot(['assigned_at']);
    }

    public function testCases(): HasMany
    {
        return $this->hasMany(TestCase::class);
    }

    public function submissions(): HasMany
    {
        return $this->hasMany(TestCaseSubmission::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    protected static function generateUniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title);
        $slug = $base;
        $counter = 1;

        while (
            static::where('slug', $slug)
                ->when($ignoreId, fn ($query) => $query->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = $base . '-' . ++$counter;
        }

        return $slug;
    }
}

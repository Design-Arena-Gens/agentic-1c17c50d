<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('client_id')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description');
            $table->string('category')->index();
            $table->json('platforms')->nullable();
            $table->json('testing_types')->nullable();
            $table->string('status')->default('draft')->index();
            $table->decimal('reward_per_bug', 10, 2)->default(0);
            $table->string('reward_currency', 3)->default('USD');
            $table->timestamp('start_date')->nullable();
            $table->timestamp('end_date')->nullable();
            $table->string('access_level')->default('public');
            $table->boolean('automation_supported')->default(false);
            $table->json('requirements')->nullable();
            $table->json('tags')->nullable();
            $table->unsignedInteger('test_cases_count')->default(0);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};

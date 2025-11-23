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
        Schema::create('test_case_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('test_case_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('tester_id')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->string('severity')->default('medium');
            $table->string('status')->default('pending')->index();
            $table->string('reference_code')->unique();
            $table->json('steps_to_reproduce')->nullable();
            $table->text('expected_result')->nullable();
            $table->text('actual_result')->nullable();
            $table->text('summary')->nullable();
            $table->json('attachments')->nullable();
            $table->json('environment')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->timestamp('reproduced_on')->nullable();
            $table->decimal('awarded_amount', 10, 2)->default(0);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('test_case_submissions');
    }
};

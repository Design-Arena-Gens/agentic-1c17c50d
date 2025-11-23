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
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('tester')->after('password');
            $table->string('title')->nullable()->after('role');
            $table->string('timezone')->nullable()->after('title');
            $table->string('avatar_url')->nullable()->after('timezone');
            $table->json('settings')->nullable()->after('avatar_url');
            $table->text('bio')->nullable()->after('settings');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'role',
                'title',
                'timezone',
                'avatar_url',
                'settings',
                'bio',
            ]);
        });
    }
};

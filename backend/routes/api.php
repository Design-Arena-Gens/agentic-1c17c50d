<?php

use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\DashboardController;
use App\Http\Controllers\API\NotificationController;
use App\Http\Controllers\API\PaymentController;
use App\Http\Controllers\API\ProfileController;
use App\Http\Controllers\API\ProjectController;
use App\Http\Controllers\API\TestCaseSubmissionController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);

    Route::middleware('auth:api')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
    });
});

Route::middleware('auth:api')->group(function () {
    Route::get('dashboard', DashboardController::class);

    Route::apiResource('projects', ProjectController::class)->except(['destroy']);
    Route::post('projects/{project}/test-cases/sync', [ProjectController::class, 'syncTestCases'])
        ->middleware('role:admin,client');
    Route::post('projects/{project}/assign-testers', [ProjectController::class, 'assignTesters'])
        ->middleware('role:admin,client');

    Route::get('payments', [PaymentController::class, 'index']);
    Route::get('payments/{payment}', [PaymentController::class, 'show']);
    Route::patch('payments/{payment}/status', [PaymentController::class, 'updateStatus'])
        ->middleware('role:admin,client');

    Route::get('submissions', [TestCaseSubmissionController::class, 'index']);
    Route::post('submissions', [TestCaseSubmissionController::class, 'store'])
        ->middleware('role:admin,tester');
    Route::patch('submissions/{testCaseSubmission}/status', [TestCaseSubmissionController::class, 'updateStatus'])
        ->middleware('role:admin,client');

    Route::get('users/{user}', [ProfileController::class, 'show']);
    Route::patch('users/{user}', [ProfileController::class, 'update']);

    Route::get('notifications', [NotificationController::class, 'index']);
    Route::post('notifications/{notification}/read', [NotificationController::class, 'markAsRead']);
});

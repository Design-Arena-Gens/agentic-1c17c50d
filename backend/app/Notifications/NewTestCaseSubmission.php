<?php

namespace App\Notifications;

use App\Http\Resources\TestCaseSubmissionResource;
use App\Models\TestCaseSubmission;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;

class NewTestCaseSubmission extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(protected TestCaseSubmission $submission)
    {
        $this->submission->loadMissing(['project', 'tester']);
    }

    public function via(object $notifiable): array
    {
        return ['database', 'broadcast'];
    }

    public function toDatabase(object $notifiable): array
    {
        return [
            'type' => 'submission.created',
            'payload' => (new TestCaseSubmissionResource($this->submission))->resolve(),
        ];
    }

    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        return new BroadcastMessage($this->toDatabase($notifiable));
    }
}

<?php

namespace App\Events;

use App\Http\Resources\TestCaseSubmissionResource;
use App\Models\TestCaseSubmission;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class TestCaseSubmissionCreated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public TestCaseSubmission $submission)
    {
    }

    public function broadcastOn(): Channel
    {
        return new PresenceChannel('projects.' . $this->submission->project_id . '.submissions');
    }

    public function broadcastAs(): string
    {
        return 'submission.created';
    }

    public function broadcastWith(): array
    {
        return (new TestCaseSubmissionResource(
            $this->submission->load(['project', 'tester'])
        ))->resolve();
    }
}

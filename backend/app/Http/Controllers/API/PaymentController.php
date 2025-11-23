<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\Payment\PaymentStatusRequest;
use App\Http\Resources\PaymentResource;
use App\Models\Payment;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function index(Request $request)
    {
        $query = Payment::query()->with(['project', 'recipient']);

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($projectId = $request->query('project_id')) {
            $query->where('project_id', $projectId);
        }

        if ($recipientId = $request->query('recipient_id')) {
            $query->where('recipient_id', $recipientId);
        }

        $this->authorize('viewAny', Payment::class);

        return PaymentResource::collection(
            $query->orderByDesc('created_at')->paginate($request->query('limit', 15))
        );
    }

    public function show(Payment $payment): PaymentResource
    {
        $this->authorize('view', $payment);

        return new PaymentResource($payment->load(['project', 'recipient']));
    }

    public function updateStatus(PaymentStatusRequest $request, Payment $payment): PaymentResource
    {
        $payment->update($request->validated());

        return new PaymentResource($payment->fresh()->load(['project', 'recipient']));
    }
}

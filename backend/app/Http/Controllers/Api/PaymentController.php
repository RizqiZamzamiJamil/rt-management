<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Bill;
use App\Models\Payment;
use App\Models\PaymentDetail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    public function index(Request $request)
    {
        $query = Payment::with([
            'house',
            'resident',
            'paymentDetails.bill.feeType',
        ])->orderByDesc('id');

        if ($request->filled('month')) {
            $query->whereMonth('payment_date', $request->month);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($builder) use ($search) {
                $builder->where('notes', 'like', "%{$search}%")
                    ->orWhere('total_amount', 'like', "%{$search}%")
                    ->orWhereHas('house', function ($houseQuery) use ($search) {
                        $houseQuery->where('house_number', 'like', "%{$search}%")
                            ->orWhere('block', 'like', "%{$search}%")
                            ->orWhere('address', 'like', "%{$search}%");
                    })
                    ->orWhereHas('resident', function ($residentQuery) use ($search) {
                        $residentQuery->where('full_name', 'like', "%{$search}%")
                            ->orWhere('phone_number', 'like', "%{$search}%");
                    })
                    ->orWhereHas('paymentDetails.bill.feeType', function ($feeTypeQuery) use ($search) {
                        $feeTypeQuery->where('name', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('year')) {
            $query->whereYear('payment_date', $request->year);
        }

        if ($request->filled('house_id')) {
            $query->where('house_id', $request->house_id);
        }

        if ($request->filled('resident_id')) {
            $query->where('resident_id', $request->resident_id);
        }

        $payments = $query->get();

        return response()->json([
            'message' => 'Data pembayaran berhasil diambil.',
            'data' => $payments,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'payment_date' => ['required', 'date'],
            'bill_ids' => ['required', 'array', 'min:1'],
            'bill_ids.*' => ['required', 'integer', 'exists:bills,id'],
            'notes' => ['nullable', 'string'],
        ]);

        $bills = Bill::with(['house', 'resident', 'feeType'])
            ->whereIn('id', $validated['bill_ids'])
            ->get();

        if ($bills->count() !== count($validated['bill_ids'])) {
            return response()->json([
                'message' => 'Sebagian tagihan tidak ditemukan.',
            ], 422);
        }

        $paidBill = $bills->firstWhere('status', 'paid');

        if ($paidBill) {
            return response()->json([
                'message' => 'Terdapat tagihan yang sudah lunas.',
                'data' => $paidBill,
            ], 422);
        }

        $firstBill = $bills->first();

        $differentHouse = $bills->contains(function ($bill) use ($firstBill) {
            return $bill->house_id !== $firstBill->house_id;
        });

        if ($differentHouse) {
            return response()->json([
                'message' => 'Pembayaran hanya dapat dilakukan untuk tagihan dari rumah yang sama.',
            ], 422);
        }

        $differentResident = $bills->contains(function ($bill) use ($firstBill) {
            return $bill->resident_id !== $firstBill->resident_id;
        });

        if ($differentResident) {
            return response()->json([
                'message' => 'Pembayaran hanya dapat dilakukan untuk tagihan dari penghuni yang sama.',
            ], 422);
        }

        $totalAmount = $bills->sum('amount');

        $payment = DB::transaction(function () use ($validated, $bills, $firstBill, $totalAmount) {
            $payment = Payment::create([
                'house_id' => $firstBill->house_id,
                'resident_id' => $firstBill->resident_id,
                'payment_date' => $validated['payment_date'],
                'total_amount' => $totalAmount,
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($bills as $bill) {
                PaymentDetail::create([
                    'payment_id' => $payment->id,
                    'bill_id' => $bill->id,
                    'amount' => $bill->amount,
                ]);

                $bill->update([
                    'status' => 'paid',
                ]);
            }

            return $payment;
        });

        $payment->load([
            'house',
            'resident',
            'paymentDetails.bill.feeType',
        ]);

        return response()->json([
            'message' => 'Pembayaran berhasil disimpan.',
            'data' => $payment,
        ], 201);
    }

    public function show(Payment $payment)
    {
        $payment->load([
            'house',
            'resident',
            'paymentDetails.bill.feeType',
        ]);

        return response()->json([
            'message' => 'Detail pembayaran berhasil diambil.',
            'data' => $payment,
        ]);
    }

    public function destroy(Payment $payment)
    {
        DB::transaction(function () use ($payment) {
            $payment->load('paymentDetails.bill');

            foreach ($payment->paymentDetails as $paymentDetail) {
                $paymentDetail->bill->update([
                    'status' => 'unpaid',
                ]);
            }

            $payment->delete();
        });

        return response()->json([
            'message' => 'Pembayaran berhasil dihapus dan tagihan dikembalikan menjadi belum lunas.',
        ]);
    }
}

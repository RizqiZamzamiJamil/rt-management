<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Bill;
use App\Models\FeeType;
use App\Models\HouseResident;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class BillController extends Controller
{
    public function index(Request $request)
    {
        $query = Bill::with(['house', 'resident', 'feeType', 'paymentDetail.payment'])
            ->orderByDesc('id');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($builder) use ($search) {
                $builder->where('notes', 'like', "%{$search}%")
                    ->orWhere('amount', 'like', "%{$search}%")
                    ->orWhereHas('house', function ($houseQuery) use ($search) {
                        $houseQuery->where('house_number', 'like', "%{$search}%")
                            ->orWhere('block', 'like', "%{$search}%")
                            ->orWhere('address', 'like', "%{$search}%");
                    })
                    ->orWhereHas('resident', function ($residentQuery) use ($search) {
                        $residentQuery->where('full_name', 'like', "%{$search}%")
                            ->orWhere('phone_number', 'like', "%{$search}%");
                    })
                    ->orWhereHas('feeType', function ($feeTypeQuery) use ($search) {
                        $feeTypeQuery->where('name', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('billing_type')) {
            $query->where('billing_type', $request->billing_type);
        }

        if ($request->filled('fee_type_id')) {
            $query->where('fee_type_id', $request->fee_type_id);
        }

        if ($request->filled('month')) {
            $query->where('month', $request->month);
        }

        if ($request->filled('year')) {
            $query->where('year', $request->year);
        }

        if ($request->filled('house_id')) {
            $query->where('house_id', $request->house_id);
        }

        if ($request->filled('resident_id')) {
            $query->where('resident_id', $request->resident_id);
        }

        $bills = $query->get();

        return response()->json([
            'message' => 'Data tagihan berhasil diambil.',
            'data' => $bills,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'house_id' => ['required', 'exists:houses,id'],
            'resident_id' => ['required', 'exists:residents,id'],
            'fee_type_id' => ['required', 'exists:fee_types,id'],
            'month' => ['required', 'integer', 'between:1,12'],
            'year' => ['required', 'integer', 'min:2000', 'max:2100'],
            'amount' => ['nullable', 'integer', 'min:0'],
            'notes' => ['nullable', 'string'],
        ]);

        $activeHouseResident = HouseResident::where('house_id', $validated['house_id'])
            ->where('resident_id', $validated['resident_id'])
            ->whereNull('end_date')
            ->first();

        if (! $activeHouseResident) {
            return response()->json([
                'message' => 'Penghuni tidak sedang aktif di rumah tersebut.',
            ], 422);
        }

        $existingBill = Bill::where('house_id', $validated['house_id'])
            ->where('resident_id', $validated['resident_id'])
            ->where('fee_type_id', $validated['fee_type_id'])
            ->where('month', $validated['month'])
            ->where('year', $validated['year'])
            ->first();

        if ($existingBill) {
            return response()->json([
                'message' => 'Tagihan untuk rumah, penghuni, jenis iuran, bulan, dan tahun tersebut sudah ada.',
            ], 422);
        }

        $feeType = FeeType::findOrFail($validated['fee_type_id']);

        $bill = Bill::create([
            'house_id' => $validated['house_id'],
            'resident_id' => $validated['resident_id'],
            'fee_type_id' => $validated['fee_type_id'],
            'month' => $validated['month'],
            'year' => $validated['year'],
            'amount' => $validated['amount'] ?? $feeType->amount,
            'status' => 'unpaid',
            'billing_type' => 'manual',
            'notes' => $validated['notes'] ?? 'Tagihan manual',
        ]);

        $bill->load(['house', 'resident', 'feeType']);

        return response()->json([
            'message' => 'Tagihan manual berhasil ditambahkan.',
            'data' => $bill,
        ], 201);
    }

    public function show(Bill $bill)
    {
        $bill->load(['house', 'resident', 'feeType', 'paymentDetail.payment']);

        return response()->json([
            'message' => 'Detail tagihan berhasil diambil.',
            'data' => $bill,
        ]);
    }

    public function update(Request $request, Bill $bill)
    {
        if ($bill->status === 'paid') {
            return response()->json([
                'message' => 'Tagihan yang sudah lunas tidak dapat diubah.',
            ], 422);
        }

        $validated = $request->validate([
            'house_id' => ['required', 'exists:houses,id'],
            'resident_id' => ['required', 'exists:residents,id'],
            'fee_type_id' => ['required', 'exists:fee_types,id'],
            'month' => ['required', 'integer', 'between:1,12'],
            'year' => ['required', 'integer', 'min:2000', 'max:2100'],
            'amount' => ['required', 'integer', 'min:0'],
            'notes' => ['nullable', 'string'],
        ]);

        $activeHouseResident = HouseResident::where('house_id', $validated['house_id'])
            ->where('resident_id', $validated['resident_id'])
            ->whereNull('end_date')
            ->first();

        if (! $activeHouseResident) {
            return response()->json([
                'message' => 'Penghuni tidak sedang aktif di rumah tersebut.',
            ], 422);
        }

        $duplicateBill = Bill::where('house_id', $validated['house_id'])
            ->where('resident_id', $validated['resident_id'])
            ->where('fee_type_id', $validated['fee_type_id'])
            ->where('month', $validated['month'])
            ->where('year', $validated['year'])
            ->where('id', '!=', $bill->id)
            ->first();

        if ($duplicateBill) {
            return response()->json([
                'message' => 'Tagihan dengan data yang sama sudah ada.',
            ], 422);
        }

        $bill->update([
            'house_id' => $validated['house_id'],
            'resident_id' => $validated['resident_id'],
            'fee_type_id' => $validated['fee_type_id'],
            'month' => $validated['month'],
            'year' => $validated['year'],
            'amount' => $validated['amount'],
            'notes' => $validated['notes'] ?? null,
        ]);

        $bill->load(['house', 'resident', 'feeType']);

        return response()->json([
            'message' => 'Tagihan berhasil diperbarui.',
            'data' => $bill,
        ]);
    }

    public function destroy(Bill $bill)
    {
        if ($bill->status === 'paid') {
            return response()->json([
                'message' => 'Tagihan yang sudah lunas tidak dapat dihapus.',
            ], 422);
        }

        $bill->delete();

        return response()->json([
            'message' => 'Tagihan berhasil dihapus.',
        ]);
    }

    public function generateAutoBills(Request $request)
    {
        $validated = $request->validate([
            'month' => ['required', 'integer', 'between:1,12'],
            'year' => ['required', 'integer', 'min:2000', 'max:2100'],
        ]);

        $feeTypes = FeeType::all();

        if ($feeTypes->isEmpty()) {
            return response()->json([
                'message' => 'Jenis iuran belum tersedia.',
            ], 422);
        }

        $activePermanentResidents = HouseResident::with(['resident', 'house'])
            ->whereNull('end_date')
            ->whereHas('resident', function ($query) {
                $query->where('resident_status', 'permanent');
            })
            ->get();

        $createdCount = 0;
        $skippedCount = 0;

        DB::transaction(function () use ($activePermanentResidents, $feeTypes, $validated, &$createdCount, &$skippedCount) {
            foreach ($activePermanentResidents as $houseResident) {
                foreach ($feeTypes as $feeType) {
                    $existingBill = Bill::where('house_id', $houseResident->house_id)
                        ->where('resident_id', $houseResident->resident_id)
                        ->where('fee_type_id', $feeType->id)
                        ->where('month', $validated['month'])
                        ->where('year', $validated['year'])
                        ->first();

                    if ($existingBill) {
                        $skippedCount++;
                        continue;
                    }

                    Bill::create([
                        'house_id' => $houseResident->house_id,
                        'resident_id' => $houseResident->resident_id,
                        'fee_type_id' => $feeType->id,
                        'month' => $validated['month'],
                        'year' => $validated['year'],
                        'amount' => $feeType->amount,
                        'status' => 'unpaid',
                        'billing_type' => 'auto',
                        'notes' => 'Tagihan otomatis bulanan',
                    ]);

                    $createdCount++;
                }
            }
        });

        return response()->json([
            'message' => 'Generate tagihan otomatis selesai.',
            'data' => [
                'created_count' => $createdCount,
                'skipped_count' => $skippedCount,
            ],
        ]);
    }
}

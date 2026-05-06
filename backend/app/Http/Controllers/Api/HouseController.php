<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\House;
use App\Models\HouseResident;
use App\Models\Resident;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class HouseController extends Controller
{
    public function index(Request $request)
    {
        $query = House::with('currentHouseResident.resident')
            ->orderByDesc('id');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($builder) use ($search) {
                $builder->where('house_number', 'like', "%{$search}%")
                    ->orWhere('block', 'like', "%{$search}%")
                    ->orWhere('address', 'like', "%{$search}%")
                    ->orWhereHas('currentHouseResident.resident', function ($residentQuery) use ($search) {
                        $residentQuery->where('full_name', 'like', "%{$search}%")
                            ->orWhere('phone_number', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('block')) {
            $query->where('block', $request->block);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $houses = $query->get();

        return response()->json([
            'message' => 'Data rumah berhasil diambil.',
            'data' => $houses,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'house_number' => ['required', 'string', 'max:50', 'unique:houses,house_number'],
            'block' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string'],
            'status' => ['nullable', 'in:occupied,empty'],
        ]);

        $validated['status'] = $validated['status'] ?? 'empty';

        $house = House::create($validated);

        return response()->json([
            'message' => 'Data rumah berhasil ditambahkan.',
            'data' => $house,
        ], 201);
    }

    public function show(House $house)
    {
        $house->load([
            'currentHouseResident.resident',
            'houseResidents.resident',
            'bills.resident',
            'bills.feeType',
            'bills.paymentDetail.payment',
            'payments.resident',
            'payments.paymentDetails.bill.feeType',
        ]);

        return response()->json([
            'message' => 'Detail rumah berhasil diambil.',
            'data' => $house,
        ]);
    }

    public function update(Request $request, House $house)
    {
        $validated = $request->validate([
            'house_number' => ['required', 'string', 'max:50', 'unique:houses,house_number,' . $house->id],
            'block' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string'],
            'status' => ['nullable', 'in:occupied,empty'],
        ]);

        $house->update($validated);

        return response()->json([
            'message' => 'Data rumah berhasil diperbarui.',
            'data' => $house,
        ]);
    }

    public function destroy(House $house)
    {
        if ($house->houseResidents()->exists() || $house->bills()->exists() || $house->payments()->exists()) {
            return response()->json([
                'message' => 'Rumah tidak dapat dihapus karena sudah memiliki data penghuni, tagihan, atau pembayaran.',
            ], 422);
        }

        $house->delete();

        return response()->json([
            'message' => 'Data rumah berhasil dihapus.',
        ]);
    }

    public function assignResident(Request $request, House $house)
    {
        $validated = $request->validate([
            'resident_id' => ['required', 'exists:residents,id'],
            'start_date' => ['required', 'date'],
        ]);

        $resident = Resident::findOrFail($validated['resident_id']);

        $activeHouseResident = HouseResident::where('house_id', $house->id)
            ->whereNull('end_date')
            ->first();

        if ($activeHouseResident) {
            return response()->json([
                'message' => 'Rumah ini masih memiliki penghuni aktif. Keluarkan penghuni aktif terlebih dahulu.',
            ], 422);
        }

        $residentActiveInAnotherHouse = HouseResident::where('resident_id', $resident->id)
            ->whereNull('end_date')
            ->first();

        if ($residentActiveInAnotherHouse) {
            return response()->json([
                'message' => 'Penghuni ini masih tercatat aktif di rumah lain.',
            ], 422);
        }

        DB::transaction(function () use ($house, $resident, $validated) {
            HouseResident::create([
                'house_id' => $house->id,
                'resident_id' => $resident->id,
                'start_date' => $validated['start_date'],
                'end_date' => null,
                'move_out_reason' => null,
            ]);

            $house->update([
                'status' => 'occupied',
            ]);
        });

        $house->load('currentHouseResident.resident', 'houseResidents.resident');

        return response()->json([
            'message' => 'Penghuni berhasil ditambahkan ke rumah.',
            'data' => $house,
        ]);
    }

    public function vacateResident(Request $request, House $house)
    {
        $validated = $request->validate([
            'end_date' => ['required', 'date'],
            'move_out_reason' => ['nullable', 'string'],
        ]);

        $activeHouseResident = HouseResident::where('house_id', $house->id)
            ->whereNull('end_date')
            ->first();

        if (! $activeHouseResident) {
            return response()->json([
                'message' => 'Rumah ini tidak memiliki penghuni aktif.',
            ], 422);
        }

        if ($validated['end_date'] < $activeHouseResident->start_date) {
            return response()->json([
                'message' => 'Tanggal keluar tidak boleh lebih awal dari tanggal masuk.',
            ], 422);
        }

        DB::transaction(function () use ($house, $activeHouseResident, $validated) {
            $activeHouseResident->update([
                'end_date' => $validated['end_date'],
                'move_out_reason' => $validated['move_out_reason'] ?? null,
            ]);

            $house->update([
                'status' => 'empty',
            ]);
        });

        $house->load('currentHouseResident.resident', 'houseResidents.resident');

        return response()->json([
            'message' => 'Penghuni berhasil dikeluarkan dari rumah.',
            'data' => $house,
        ]);
    }
}

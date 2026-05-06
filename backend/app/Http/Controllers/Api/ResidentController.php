<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Resident;
use Illuminate\Http\Request;

class ResidentController extends Controller
{
    public function index(Request $request)
    {
        $query = Resident::query()->orderByDesc('id');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($builder) use ($search) {
                $builder->where('full_name', 'like', "%{$search}%")
                    ->orWhere('phone_number', 'like', "%{$search}%")
                    ->orWhere('occupation', 'like', "%{$search}%");
            });
        }

        if ($request->filled('gender')) {
            $query->where('gender', $request->gender);
        }

        if ($request->filled('resident_status')) {
            $query->where('resident_status', $request->resident_status);
        }

        if ($request->filled('marital_status')) {
            $query->where('marital_status', $request->marital_status);
        }

        $residents = $query->get();

        return response()->json([
            'message' => 'Data penghuni berhasil diambil.',
            'data' => $residents,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'in:male,female'],
            'ktp_photo' => ['nullable', 'image', 'max:2048'],
            'resident_status' => ['required', 'in:permanent,contract'],
            'phone_number' => ['required', 'string', 'max:20'],
            'marital_status' => ['required', 'in:single,married'],
            'occupation' => ['nullable', 'string', 'max:255'],
        ]);

        if ($request->hasFile('ktp_photo')) {
            $validated['ktp_photo'] = $request->file('ktp_photo')->store('ktp-photos', 'public');
        }

        $resident = Resident::create($validated);

        return response()->json([
            'message' => 'Data penghuni berhasil ditambahkan.',
            'data' => $resident,
        ], 201);
    }

    public function show(Resident $resident)
    {
        $resident->load([
            'houseResidents.house',
            'bills.house',
            'bills.feeType',
            'payments.house',
        ]);

        return response()->json([
            'message' => 'Detail penghuni berhasil diambil.',
            'data' => $resident,
        ]);
    }

    public function update(Request $request, Resident $resident)
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'in:male,female'],
            'ktp_photo' => ['nullable', 'image', 'max:2048'],
            'resident_status' => ['required', 'in:permanent,contract'],
            'phone_number' => ['required', 'string', 'max:20'],
            'marital_status' => ['required', 'in:single,married'],
            'occupation' => ['nullable', 'string', 'max:255'],
        ]);

        if ($request->hasFile('ktp_photo')) {
            $validated['ktp_photo'] = $request->file('ktp_photo')->store('ktp-photos', 'public');
        }

        $resident->update($validated);

        return response()->json([
            'message' => 'Data penghuni berhasil diperbarui.',
            'data' => $resident,
        ]);
    }

    public function destroy(Resident $resident)
    {
        if ($resident->houseResidents()->exists() || $resident->bills()->exists() || $resident->payments()->exists()) {
            return response()->json([
                'message' => 'Penghuni tidak dapat dihapus karena sudah memiliki history hunian, tagihan, atau pembayaran.',
            ], 422);
        }

        $resident->delete();

        return response()->json([
            'message' => 'Data penghuni berhasil dihapus.',
        ]);
    }
}

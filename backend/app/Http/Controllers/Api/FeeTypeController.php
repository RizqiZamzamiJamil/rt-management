<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FeeType;

class FeeTypeController extends Controller
{
    public function index()
    {
        return response()->json([
            'message' => 'Data jenis iuran berhasil diambil.',
            'data' => FeeType::orderBy('name')->get(),
        ]);
    }
}

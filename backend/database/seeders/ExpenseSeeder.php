<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ExpenseSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        DB::table('expenses')->insert([
            // Januari 2026
            [
                'title' => 'Gaji Satpam',
                'category' => 'security',
                'description' => 'Gaji satpam bulan Januari 2026',
                'expense_date' => '2026-01-01',
                'amount' => 900000,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Token Listrik Pos Satpam',
                'category' => 'operational',
                'description' => 'Token listrik pos satpam bulan Januari 2026',
                'expense_date' => '2026-01-03',
                'amount' => 120000,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Pembersihan Area Gerbang',
                'category' => 'cleaning',
                'description' => 'Biaya pembersihan area gerbang perumahan',
                'expense_date' => '2026-01-12',
                'amount' => 150000,
                'created_at' => $now,
                'updated_at' => $now,
            ],

            // Februari 2026
            [
                'title' => 'Gaji Satpam',
                'category' => 'security',
                'description' => 'Gaji satpam bulan Februari 2026',
                'expense_date' => '2026-02-01',
                'amount' => 900000,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Pembelian Alat Kebersihan',
                'category' => 'cleaning',
                'description' => 'Pembelian sapu, sekop, dan kantong sampah',
                'expense_date' => '2026-02-10',
                'amount' => 180000,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Perbaikan Kamera CCTV',
                'category' => 'security',
                'description' => 'Perbaikan kamera CCTV di area pos satpam',
                'expense_date' => '2026-02-18',
                'amount' => 275000,
                'created_at' => $now,
                'updated_at' => $now,
            ],

            // Maret 2026
            [
                'title' => 'Gaji Satpam',
                'category' => 'security',
                'description' => 'Gaji satpam bulan Maret 2026',
                'expense_date' => '2026-03-01',
                'amount' => 900000,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Token Listrik Pos Satpam',
                'category' => 'operational',
                'description' => 'Token listrik pos satpam bulan Maret 2026',
                'expense_date' => '2026-03-05',
                'amount' => 130000,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Perbaikan Lampu Jalan',
                'category' => 'facility',
                'description' => 'Penggantian lampu jalan di Blok A',
                'expense_date' => '2026-03-18',
                'amount' => 250000,
                'created_at' => $now,
                'updated_at' => $now,
            ],

            // April 2026
            [
                'title' => 'Gaji Satpam',
                'category' => 'security',
                'description' => 'Gaji satpam bulan April 2026',
                'expense_date' => '2026-04-01',
                'amount' => 900000,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Token Listrik Pos Satpam',
                'category' => 'operational',
                'description' => 'Token listrik pos satpam bulan April 2026',
                'expense_date' => '2026-04-05',
                'amount' => 125000,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Perawatan Taman',
                'category' => 'maintenance',
                'description' => 'Perawatan taman kecil area gerbang',
                'expense_date' => '2026-04-20',
                'amount' => 200000,
                'created_at' => $now,
                'updated_at' => $now,
            ],

            // Mei 2026
            [
                'title' => 'Gaji Satpam',
                'category' => 'security',
                'description' => 'Gaji satpam bulan Mei 2026',
                'expense_date' => '2026-05-01',
                'amount' => 900000,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Token Listrik Pos Satpam',
                'category' => 'operational',
                'description' => 'Token listrik pos satpam bulan Mei 2026',
                'expense_date' => '2026-05-04',
                'amount' => 125000,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Perbaikan Selokan',
                'category' => 'maintenance',
                'description' => 'Perbaikan saluran air di Blok B',
                'expense_date' => '2026-05-12',
                'amount' => 220000,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Perbaikan Portal Masuk',
                'category' => 'facility',
                'description' => 'Perbaikan portal masuk utama perumahan',
                'expense_date' => '2026-05-18',
                'amount' => 175000,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'title' => 'Biaya Administrasi Bank',
                'category' => 'other',
                'description' => 'Biaya administrasi rekening kas RT',
                'expense_date' => '2026-05-25',
                'amount' => 25000,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);
    }
}
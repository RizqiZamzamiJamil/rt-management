<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class HouseResidentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('house_residents')->insert([
            // 15 penghuni tetap
            [
                'house_id' => 1,
                'resident_id' => 1,
                'start_date' => '2025-01-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 2,
                'resident_id' => 2,
                'start_date' => '2025-01-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 3,
                'resident_id' => 3,
                'start_date' => '2025-01-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 4,
                'resident_id' => 4,
                'start_date' => '2025-01-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 5,
                'resident_id' => 5,
                'start_date' => '2025-01-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 6,
                'resident_id' => 6,
                'start_date' => '2025-01-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 7,
                'resident_id' => 7,
                'start_date' => '2025-01-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 8,
                'resident_id' => 8,
                'start_date' => '2025-01-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 9,
                'resident_id' => 9,
                'start_date' => '2025-01-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 10,
                'resident_id' => 10,
                'start_date' => '2025-01-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 11,
                'resident_id' => 11,
                'start_date' => '2025-01-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 12,
                'resident_id' => 12,
                'start_date' => '2025-01-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 13,
                'resident_id' => 13,
                'start_date' => '2025-01-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 14,
                'resident_id' => 14,
                'start_date' => '2025-01-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 15,
                'resident_id' => 15,
                'start_date' => '2025-01-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],

            // penghuni kontrak aktif
            [
                'house_id' => 16,
                'resident_id' => 16,
                'start_date' => '2026-03-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 17,
                'resident_id' => 17,
                'start_date' => '2026-04-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],

            // contoh history lain
            [
                'house_id' => 18,
                'resident_id' => 18,
                'start_date' => '2025-08-01',
                'end_date' => '2026-02-28',
                'move_out_reason' => 'Masa kontrak selesai',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 18,
                'resident_id' => 19,
                'start_date' => '2026-03-10',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],

            // C4 - pernah dihuni 3 orang, 2 keluar dan 1 aktif
            [
                'house_id' => 19,
                'resident_id' => 20,
                'start_date' => '2025-07-01',
                'end_date' => '2026-01-31',
                'move_out_reason' => 'Pindah ke luar kota',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 19,
                'resident_id' => 21,
                'start_date' => '2026-02-05',
                'end_date' => '2026-04-20',
                'move_out_reason' => 'Kontrak tidak diperpanjang',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 19,
                'resident_id' => 22,
                'start_date' => '2026-05-01',
                'end_date' => null,
                'move_out_reason' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],

            // C5 - pernah dihuni 2 orang, dua-duanya keluar, rumah sekarang kosong
            [
                'house_id' => 20,
                'resident_id' => 23,
                'start_date' => '2025-09-01',
                'end_date' => '2026-01-15',
                'move_out_reason' => 'Selesai masa tinggal sementara',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_id' => 20,
                'resident_id' => 24,
                'start_date' => '2026-02-01',
                'end_date' => '2026-04-30',
                'move_out_reason' => 'Pindah tempat tinggal',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}

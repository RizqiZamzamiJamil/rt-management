<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class BillSeeder extends Seeder
{
    public function run(): void
    {
        $year = 2026;
        $now = now();

        $feeTypes = [
            [
                'id' => 1,
                'amount' => 100000,
            ],
            [
                'id' => 2,
                'amount' => 15000,
            ],
        ];

        $bills = [];

        // Tagihan otomatis Januari - Mei untuk 15 penghuni tetap
        foreach ([1, 2, 3, 4, 5] as $month) {
            for ($houseId = 1; $houseId <= 15; $houseId++) {
                foreach ($feeTypes as $feeType) {
                    $bills[] = [
                        'house_id' => $houseId,
                        'resident_id' => $houseId,
                        'fee_type_id' => $feeType['id'],
                        'month' => $month,
                        'year' => $year,
                        'amount' => $feeType['amount'],
                        'status' => 'unpaid',
                        'billing_type' => 'auto',
                        'notes' => 'Tagihan otomatis iuran bulanan',
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }
            }
        }

        // Tagihan manual untuk penghuni kontrak/sementara
        $manualBillPeriods = [
            // C1 dan C2 aktif pada Mei 2026
            [
                'house_id' => 16,
                'resident_id' => 16,
                'months' => [5],
                'notes' => 'Tagihan manual penghuni kontrak rumah C1',
            ],
            [
                'house_id' => 17,
                'resident_id' => 17,
                'months' => [5],
                'notes' => 'Tagihan manual penghuni kontrak rumah C2',
            ],

            // C3 - 2 penghuni: 1 keluar, 1 aktif
            [
                'house_id' => 18,
                'resident_id' => 18,
                'months' => [1, 2],
                'notes' => 'Tagihan manual penghuni lama rumah C3',
            ],
            [
                'house_id' => 18,
                'resident_id' => 19,
                'months' => [3, 4, 5],
                'notes' => 'Tagihan manual penghuni aktif rumah C3',
            ],

            // C4 - 3 penghuni: 2 keluar, 1 aktif
            [
                'house_id' => 19,
                'resident_id' => 20,
                'months' => [1],
                'notes' => 'Tagihan manual penghuni lama rumah C4',
            ],
            [
                'house_id' => 19,
                'resident_id' => 21,
                'months' => [2, 3, 4],
                'notes' => 'Tagihan manual penghuni lama rumah C4',
            ],
            [
                'house_id' => 19,
                'resident_id' => 22,
                'months' => [5],
                'notes' => 'Tagihan manual penghuni aktif rumah C4',
            ],

            // C5 - 2 penghuni keluar, rumah kosong
            [
                'house_id' => 20,
                'resident_id' => 23,
                'months' => [1],
                'notes' => 'Tagihan manual penghuni lama rumah C5',
            ],
            [
                'house_id' => 20,
                'resident_id' => 24,
                'months' => [2, 3, 4],
                'notes' => 'Tagihan manual penghuni lama rumah C5',
            ],
        ];

        foreach ($manualBillPeriods as $period) {
            foreach ($period['months'] as $month) {
                foreach ($feeTypes as $feeType) {
                    $bills[] = [
                        'house_id' => $period['house_id'],
                        'resident_id' => $period['resident_id'],
                        'fee_type_id' => $feeType['id'],
                        'month' => $month,
                        'year' => $year,
                        'amount' => $feeType['amount'],
                        'status' => 'unpaid',
                        'billing_type' => 'manual',
                        'notes' => $period['notes'],
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }
            }
        }

        DB::table('bills')->insert($bills);
    }
}
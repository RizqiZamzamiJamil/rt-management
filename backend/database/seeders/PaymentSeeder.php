<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PaymentSeeder extends Seeder
{
    public function run(): void
    {
        $year = 2026;
        $now = now();

        $paymentPeriods = [];

        // Januari - April 2026: semua penghuni tetap lunas
        foreach ([1, 2, 3, 4] as $month) {
            for ($houseId = 1; $houseId <= 15; $houseId++) {
                $paymentPeriods[] = [
                    'house_id' => $houseId,
                    'resident_id' => $houseId,
                    'month' => $month,
                    'payment_day' => '05',
                    'notes' => 'Pembayaran iuran bulanan',
                ];
            }
        }

        // Mei 2026: dari 15 penghuni tetap, 13 sudah lunas
        for ($houseId = 1; $houseId <= 13; $houseId++) {
            $paymentPeriods[] = [
                'house_id' => $houseId,
                'resident_id' => $houseId,
                'month' => 5,
                'payment_day' => '05',
                'notes' => 'Pembayaran iuran Mei 2026',
            ];
        }

        // Pembayaran manual penghuni kontrak/sementara
        $manualPayments = [
            // C1 lunas Mei, C2 sengaja belum lunas
            [
                'house_id' => 16,
                'resident_id' => 16,
                'months' => [5],
                'payment_day' => '07',
                'notes' => 'Pembayaran manual penghuni kontrak C1',
            ],

            // C3 - Dimas lunas Jan-Feb
            [
                'house_id' => 18,
                'resident_id' => 18,
                'months' => [1, 2],
                'payment_day' => '06',
                'notes' => 'Pembayaran iuran penghuni lama rumah C3',
            ],

            // C3 - Galih lunas Mar-Apr, Mei sengaja belum lunas
            [
                'house_id' => 18,
                'resident_id' => 19,
                'months' => [3, 4],
                'payment_day' => '07',
                'notes' => 'Pembayaran iuran penghuni aktif rumah C3',
            ],

            // C4 - Ilham lunas Jan
            [
                'house_id' => 19,
                'resident_id' => 20,
                'months' => [1],
                'payment_day' => '08',
                'notes' => 'Pembayaran iuran penghuni lama rumah C4',
            ],

            // C4 - Farah lunas Feb-Apr
            [
                'house_id' => 19,
                'resident_id' => 21,
                'months' => [2, 3, 4],
                'payment_day' => '08',
                'notes' => 'Pembayaran iuran penghuni lama rumah C4',
            ],

            // C4 - Bayu lunas Mei
            [
                'house_id' => 19,
                'resident_id' => 22,
                'months' => [5],
                'payment_day' => '09',
                'notes' => 'Pembayaran iuran penghuni aktif rumah C4',
            ],

            // C5 - Nisa lunas Jan
            [
                'house_id' => 20,
                'resident_id' => 23,
                'months' => [1],
                'payment_day' => '10',
                'notes' => 'Pembayaran iuran penghuni lama rumah C5',
            ],

            // C5 - Reza lunas Feb-Apr
            [
                'house_id' => 20,
                'resident_id' => 24,
                'months' => [2, 3, 4],
                'payment_day' => '10',
                'notes' => 'Pembayaran iuran penghuni lama rumah C5',
            ],
        ];

        foreach ($manualPayments as $manualPayment) {
            foreach ($manualPayment['months'] as $month) {
                $paymentPeriods[] = [
                    'house_id' => $manualPayment['house_id'],
                    'resident_id' => $manualPayment['resident_id'],
                    'month' => $month,
                    'payment_day' => $manualPayment['payment_day'],
                    'notes' => $manualPayment['notes'],
                ];
            }
        }

        foreach ($paymentPeriods as $period) {
            $satpamBill = DB::table('bills')
                ->where('house_id', $period['house_id'])
                ->where('resident_id', $period['resident_id'])
                ->where('fee_type_id', 1)
                ->where('month', $period['month'])
                ->where('year', $year)
                ->first();

            $cleaningBill = DB::table('bills')
                ->where('house_id', $period['house_id'])
                ->where('resident_id', $period['resident_id'])
                ->where('fee_type_id', 2)
                ->where('month', $period['month'])
                ->where('year', $year)
                ->first();

            if (! $satpamBill || ! $cleaningBill) {
                continue;
            }

            $paymentId = DB::table('payments')->insertGetId([
                'house_id' => $period['house_id'],
                'resident_id' => $period['resident_id'],
                'payment_date' => $year . '-' . str_pad($period['month'], 2, '0', STR_PAD_LEFT) . '-' . $period['payment_day'],
                'total_amount' => 115000,
                'notes' => $period['notes'],
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            DB::table('payment_details')->insert([
                [
                    'payment_id' => $paymentId,
                    'bill_id' => $satpamBill->id,
                    'amount' => 100000,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'payment_id' => $paymentId,
                    'bill_id' => $cleaningBill->id,
                    'amount' => 15000,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
            ]);

            DB::table('bills')
                ->whereIn('id', [$satpamBill->id, $cleaningBill->id])
                ->update([
                    'status' => 'paid',
                    'updated_at' => $now,
                ]);
        }
    }
}
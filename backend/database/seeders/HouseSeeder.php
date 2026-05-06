<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class HouseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('houses')->insert([
            [
                'house_number' => 'A1',
                'block' => 'A',
                'address' => 'Blok A Nomor 1',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'A2',
                'block' => 'A',
                'address' => 'Blok A Nomor 2',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'A3',
                'block' => 'A',
                'address' => 'Blok A Nomor 3',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'A4',
                'block' => 'A',
                'address' => 'Blok A Nomor 4',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'A5',
                'block' => 'A',
                'address' => 'Blok A Nomor 5',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'A6',
                'block' => 'A',
                'address' => 'Blok A Nomor 6',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'A7',
                'block' => 'A',
                'address' => 'Blok A Nomor 7',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'A8',
                'block' => 'A',
                'address' => 'Blok A Nomor 8',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'A9',
                'block' => 'A',
                'address' => 'Blok A Nomor 9',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'A10',
                'block' => 'A',
                'address' => 'Blok A Nomor 10',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'B1',
                'block' => 'B',
                'address' => 'Blok B Nomor 1',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'B2',
                'block' => 'B',
                'address' => 'Blok B Nomor 2',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'B3',
                'block' => 'B',
                'address' => 'Blok B Nomor 3',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'B4',
                'block' => 'B',
                'address' => 'Blok B Nomor 4',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'B5',
                'block' => 'B',
                'address' => 'Blok B Nomor 5',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],

            // 5 rumah lainnya, beberapa kosong dan beberapa kontrak
            [
                'house_number' => 'C1',
                'block' => 'C',
                'address' => 'Blok C Nomor 1',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'C2',
                'block' => 'C',
                'address' => 'Blok C Nomor 2',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'C3',
                'block' => 'C',
                'address' => 'Blok C Nomor 3',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'C4',
                'block' => 'C',
                'address' => 'Blok C Nomor 4',
                'status' => 'occupied',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'house_number' => 'C5',
                'block' => 'C',
                'address' => 'Blok C Nomor 5',
                'status' => 'empty',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}

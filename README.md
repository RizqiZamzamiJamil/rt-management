# Panduan Instalasi dan Penggunaan RT Management

RT Management adalah aplikasi administrasi RT untuk mengelola penghuni, rumah, riwayat hunian, tagihan, pembayaran, pengeluaran, dashboard, dan laporan.

## Tech Stack

- Backend: Laravel
- Frontend: React + Vite
- Database: MySQL

## Kebutuhan Sistem

Pastikan komputer sudah memiliki:

- PHP 8.2 atau lebih baru
- Composer
- Node.js 18 atau lebih baru
- NPM
- MySQL
- phpMyAdmin
- Git

Cek versi:

```bash
php -v
composer -V
node -v
npm -v
```

## 1. Clone Repository

```bash
git clone https://github.com/RizqiZamzamiJamil/rt-management.git
```

## 2. Membuat Database melalui phpMyAdmin

1. Jalankan Apache/Nginx dan MySQL melalui Laragon atau XAMPP.
2. Buka browser lalu akses phpMyAdmin, umumnya: `http://localhost/phpmyadmin`.
3. Login ke phpMyAdmin. Pada instalasi lokal biasanya username `root` dan password kosong.
4. Klik menu **Databases** atau **Basis Data**.
5. Isi nama database:

```text
rt_management
```

6. Pilih collation `utf8mb4_unicode_ci` .
7. Klik **Create** atau **Buat**.
8. Pastikan database `rt_management` muncul di sidebar phpMyAdmin.

## 3. Setup Backend Laravel

```bash
cd rt-management/backend
composer install
copy .env.example .env
php artisan key:generate
```

Untuk Linux/Mac:

```bash
cp .env.example .env
```

Edit file `.env`:

```env
APP_NAME="RT Management"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=rt_management
DB_USERNAME=root
DB_PASSWORD=
```

Jika MySQL memiliki password, isi `DB_PASSWORD` sesuai password MySQL lokal.

Jalankan migration dan seeder:

```bash
php artisan key:generate
php artisan migrate:fresh --seed
php artisan storage:link
php artisan optimize:clear
```

Jalankan backend:

```bash
php artisan serve
```

Backend berjalan di:

```text
http://127.0.0.1:8000
```

## 4. Setup Frontend React

Buka terminal baru:

```bash
cd rt-management/frontend
npm install
```

Buat file `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Jalankan frontend:

```bash
npm run dev
```

Frontend biasanya berjalan di:

```text
http://localhost:5173
```

## 5. Akun Login Default

```text
Email    : rt@gmail.com
Password : password
```

## 6. Cara Menjalankan Aplikasi

Gunakan dua terminal.

Terminal backend (masuk ke root folder backend):

```bash
php artisan serve
```

Terminal frontend (masuk ke root folder frontend):

```bash
npm run dev
```

Buka frontend di browser, lalu login menggunakan akun default.

## 7. Troubleshooting

### Database tidak ditemukan

Pastikan database `rt_management` sudah dibuat melalui phpMyAdmin dan konfigurasi `.env` backend sudah benar.

```bash
php artisan optimize:clear
php artisan migrate:fresh --seed
```

### Migration gagal karena koneksi database

Pastikan MySQL berjalan dan `DB_USERNAME` / `DB_PASSWORD` sesuai konfigurasi phpMyAdmin lokal.

### Frontend tidak jalan

Masuk ke root folder backend:

```bash
npm install
npm run dev
```

### Laravel dependency belum ada

Masuk ke root folder frontend:

```bash
composer install
```

## 8. Dokumentasi Tambahan

- ERD: `ERD RT Management.png`
- ERD PDF: `ERD RT Management.pdf`
- Panduan Instalasi dan Tutorial Penggunaan: `Panduan Instalasi dan Penggunaan.pdf`

# Blog Football (Next.js & Hono.js)

Ini adalah aplikasi web full-stack sederhana yang dibangun menggunakan Next.js (App Router) untuk frontend dan Hono.js untuk backend API.

Aplikasi ini mencakup autentikasi pengguna (Sign Up, Sign In, Sign Out) dan fungsionalitas CRUD (Create, Read, Update, Delete) penuh untuk postingan blog.

## Fitur Utama

- **Autentikasi Pengguna:** Pendaftaran dan login berbasis JWT.
- **Manajemen Postingan:** Fungsionalitas CRUD penuh untuk postingan.
- **Perlindungan Rute:** Rute frontend (seperti membuat post) dan endpoint backend (seperti menghapus post) dilindungi.
- **UI Bersih:** UI yang rapi dan responsif dibangun dengan DaisyUI.
- **Modal Konfirmasi:** Pengalaman pengguna (UX) yang lebih baik dengan modal konfirmasi untuk tindakan destruktif (Sign Out & Delete).

## Tumpukan Teknologi (Tech Stack)

- **Frontend:** Next.js (App Router), React, Tailwind CSS, DaisyUI
- **Backend:** Hono.js (Node.js)
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Autentikasi:** JWT (JSON Web Tokens)

---

## Instalasi dan Menjalankan Proyek

Proyek ini dibagi menjadi dua bagian: `backend` dan `frontend`. Keduanya harus dijalankan secara bersamaan di terminal yang terpisah.

### Prasyarat

- [Node.js](https://nodejs.org/) (v18 atau lebih baru)
- [PostgreSQL](https://www.postgresql.org/download/) yang sedang berjalan
- `npm` (atau `yarn` / `pnpm`)

---

### 1. Setup Backend (Hono.js)

Pertama, siapkan API dan database.

1.  **Navigasi ke folder backend:**
    ```bash
    cd backend
    ```

2.  **Install dependensi:**
    ```bash
    npm install
    ```

3.  **Setup Database & Environment**
    * Pastikan PostgreSQL Anda berjalan.
    * Buat database baru di PostgreSQL. (Contoh: `hono_next_db`)
    * Buat file `.env` di dalam folder `backend` dan tambahkan variabel berikut. Ganti dengan kredensial Anda:

    ```env
    # Contoh koneksi string PostgreSQL
    DATABASE_URL="postgresql://NAMA_USER:PASSWORD_ANDA@localhost:5432/NAMA_DATABASE_ANDA"

    # Buat kunci rahasia JWT Anda sendiri
    JWT_SECRET="ini-adalah-kunci-rahasia-yang-sangat-kuat"
    ```

4.  **Jalankan Migrasi Database:**
    Perintah ini akan membaca `prisma/schema.prisma` dan membuat tabel di database Anda.
    ```bash
    npx prisma migrate dev
    ```

5.  **Jalankan Server Backend:**
    ```bash
    npm run dev
    ```
    Server backend Anda sekarang berjalan di `http://localhost:8000`.

---

### 2. Setup Frontend (Next.js)

Sekarang, jalankan aplikasi frontend di terminal **kedua**.

1.  **Navigasi ke folder frontend:**
    (Dari folder root proyek)
    ```bash
    cd frontend
    ```

2.  **Install dependensi:**
    ```bash
    npm install
    ```

3.  **Jalankan Server Frontend:**
    ```bash
    npm run dev
    ```
    Buka browser Anda dan kunjungi `http://localhost:3000`.

Aplikasi Anda sekarang berjalan penuh! Anda dapat mendaftar untuk akun baru dan mulai membuat postingan.

---

## Catatan Proyek

### Pilihan Teknis (Reasoning)

- **Hono.js (Backend):** Dipilih karena sangat ringan, cepat, dan memiliki API yang familiar (mirip Express). Ini sempurna untuk API JSON sederhana dan tidak memerlukan banyak *boilerplate*.
- **Next.js App Router (Frontend):** Dipilih untuk memanfaatkan fitur-fitur modern React.
    - **Server Components:** Digunakan di halaman `All Posts` (`page.tsx`) untuk mengambil data langsung di server.
    - **Client Components:** Digunakan untuk semua halaman interaktif (`'use client'`) seperti form login, detail post, dan navbar.
    - **Route Groups (`(auth)`, `(main)`):** Digunakan untuk menerapkan *layout* yang berbeda. `(auth)` memiliki layout form terpusat, sementara `(main)` memiliki layout yang memeriksa apakah pengguna sudah login (perlindungan rute).
- **Prisma (ORM):** Dipilih karena *type-safety* (keamanan tipe) yang luar biasa dengan TypeScript. Ini membuat interaksi database menjadi sangat mudah dan bebas dari kesalahan.
- **DaisyUI (UI):** Dipilih sebagai *plugin* untuk Tailwind CSS. Ini memungkinkan kita membangun komponen UI yang bersih (seperti `card`, `modal`, `navbar`) dengan cepat tanpa meninggalkan HTML kita, menjaga *development* tetap cepat dan konsisten.
- **JWT (Autentikasi):** Pendekatan *stateless* klasik. Backend membuat token saat login, dan frontend menyimpannya (di `AuthContext` dan cookie) untuk dikirim di setiap permintaan API yang dilindungi.
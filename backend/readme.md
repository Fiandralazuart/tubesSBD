# RentHouse Backend

Backend API untuk aplikasi **RentHouse**, yaitu sistem manajemen penyewaan properti berbasis web.

Backend dikembangkan menggunakan Node.js, Express.js, TypeScript, dan MySQL.

## 1. Tech Stack

| Teknologi | Fungsi |
|---|---|
| Node.js | Runtime JavaScript |
| Express.js | Framework REST API |
| TypeScript | Superset JavaScript dengan static typing |
| MySQL | Relational Database Management System |
| mysql2 | Driver untuk menghubungkan Node.js dengan MySQL |
| dotenv | Mengelola environment variables |
| tsx | Menjalankan TypeScript secara langsung |

## 2. Struktur Folder

```text
backend/
├── database/
│   ├── script/
│   │   ├── schema.ts
│   │   └── seed.ts
│   ├── schema.sql
│   └── seed.sql
│
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   └── test.ts
│   │
│   ├── controller/
│   ├── middleware/
│   ├── routes/
│   │   └── api.ts
│   │
│   ├── services/
│   ├── utils/
│   ├── validations/
│   │
│   ├── app.ts
│   └── server.ts
│
├── .env
├── .gitignore
├── .prettierrc
├── package.json
├── package-lock.json
└── tsconfig.json
```

### Penjelasan Folder

#### `database/`
Menyimpan seluruh kebutuhan database dan script untuk inisialisasi database.

- `schema.sql`: Berisi perintah SQL untuk membuat tabel, relasi, constraint, dan index.
- `seed.sql`: Berisi data awal atau dummy untuk keperluan pengujian.
- `script/schema.ts`: Script TypeScript untuk menjalankan `schema.sql`.
- `script/seed.ts`: Script TypeScript untuk menjalankan `seed.sql`.

#### `src/config/`
Menyimpan konfigurasi aplikasi.

- `database.ts`: Membuat koneksi MySQL menggunakan connection pool.
- `test.ts`: File pengujian koneksi database.

#### `src/controller/`
Menangani request dan response dari client.

Tugas controller:
- Menerima request dari routes.
- Mengambil parameter, body, atau query.
- Memanggil fungsi yang tersedia di services.
- Mengembalikan response dalam format JSON.

Controller tidak digunakan untuk menulis query SQL secara langsung.

#### `src/middleware/`
Menyimpan fungsi middleware yang dijalankan sebelum request diteruskan ke controller.

Contoh:
- Authentication middleware.
- Authorization berdasarkan role pengguna.
- Error handling.
- Request logging.

#### `src/routes/`
Mendefinisikan endpoint API dan menghubungkannya dengan controller.

Contoh:
- `/api/auth`
- `/api/users`
- `/api/houses`
- `/api/rentals`

#### `src/services/`
Tempat untuk menulis business logic dan query database.

Tugas services:
- Menjalankan query SQL.
- Mengambil dan mengolah data.
- Melakukan validasi terkait aturan bisnis.
- Menangani proses transaksi database jika diperlukan.

Services menjadi penghubung antara controller dan database.

#### `src/utils/`
Menyimpan fungsi bantuan yang dapat digunakan kembali oleh berbagai bagian aplikasi.

Contoh:
- Format response.
- Helper function.
- Format tanggal.
- Generate token.

#### `src/validations/`
Menyimpan validasi input dari client.

Contoh:
- Validasi registrasi.
- Validasi login.
- Validasi data rumah.
- Validasi penyewaan.

#### `src/app.ts`
Mengatur konfigurasi utama Express.

Tugas:
- Inisialisasi Express.
- Registrasi middleware.
- Registrasi routes.
- Konfigurasi error handler.

#### `src/server.ts`
Menjadi entry point aplikasi.

Tugas:
- Memuat konfigurasi environment.
- Memastikan koneksi database tersedia.
- Menjalankan HTTP server.

## 3. Arsitektur Backend

Backend menggunakan pola pemisahan tanggung jawab berikut:

```text
              CLIENT
                 |
                 v
              ROUTES
                 |
                 v
             MIDDLEWARE
                 |
                 v
             CONTROLLER
                 |
                 v
              SERVICES
                 |
                 v
             DATABASE
                 |
                 v
               MySQL
```

Penjelasan alur:

1. Client mengirim request ke endpoint API.
2. Routes menentukan controller yang menangani request.
3. Middleware memeriksa autentikasi, otorisasi, atau kebutuhan lainnya.
4. Controller memproses request dan memanggil services.
5. Services menjalankan business logic dan query SQL.
6. Hasil pemrosesan dikembalikan melalui controller dalam bentuk response JSON.

**Catatan:** Tidak semua endpoint harus menggunakan middleware yang sama. Endpoint login dan registrasi, misalnya, dapat diakses tanpa autentikasi.

## 4. Persiapan Setelah Clone Repository

Ikuti langkah berikut ketika pertama kali mendapatkan project.

### A. Clone Repository

```bash
git clone <URL_REPOSITORY>
```

Masuk ke folder backend:

```bash
cd <NAMA_PROJECT>/backend
```

### B. Install Dependencies

Pastikan Node.js dan npm sudah terinstal.

Periksa versi:

```bash
node -v
npm -v
```

Install seluruh dependencies:

```bash
npm install
```

### C. Konfigurasi Environment

Buat file `.env` di dalam folder backend.

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=renthouse_user
DB_PASSWORD=renthouse123
DB_NAME=renthouse_db

PORT=3000
```

Sesuaikan konfigurasi dengan MySQL lokal masing-masing developer.

**Penting:**
- Jangan mengunggah file `.env` ke GitHub.
- Jangan menggunakan kredensial database milik anggota lain.
- Gunakan `.env.example` sebagai template konfigurasi yang boleh dibagikan.

### D. Persiapkan Database MySQL

Pastikan MySQL sudah terinstal dan berjalan.

```bash
sudo systemctl start mysql
```

Buat database dan user jika belum tersedia:

```sql
CREATE DATABASE renthouse_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

CREATE USER 'renthouse_user'@'localhost'
IDENTIFIED BY 'renthouse123';

GRANT ALL PRIVILEGES ON renthouse_db.*
TO 'renthouse_user'@'localhost';

FLUSH PRIVILEGES;
```

Jalankan melalui MySQL administrator:

```bash
sudo mysql
```

### E. Membuat Struktur Database

Jalankan:

```bash
npm run db:schema
```

Script akan membaca `database/schema.sql` dan membuat tabel beserta relasinya.

### F. Memasukkan Data Awal

Jalankan:

```bash
npm run db:seed
```

Script akan membaca `database/seed.sql` dan memasukkan data awal ke database.

**Catatan:** Seed yang belum dibuat idempotent tidak boleh dijalankan berulang kali karena dapat menyebabkan data duplikat.

### G. Menjalankan Backend

```bash
npm run dev
```

Jika berhasil, server akan berjalan pada:

```text
http://localhost:3000
```

## 5. Perintah yang Tersedia

| Perintah | Fungsi |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Menjalankan development server |
| `npm run db:schema` | Membuat struktur database |
| `npm run db:seed` | Memasukkan data awal |
| `npm run build` | Compile TypeScript |
| `npm start` | Menjalankan hasil build |

## 6. Aturan Pengembangan Tim

Agar kode tetap terstruktur dan mudah diintegrasikan, ikuti aturan berikut:

1. Setiap fitur memiliki controller, service, dan route masing-masing.
2. Query SQL dan business logic ditempatkan di services.
3. Controller hanya menangani request dan response.
4. Gunakan connection pool dari `src/config/database.ts`.
5. Jangan membuat koneksi database baru di setiap service.
6. Setiap perubahan struktur database harus diperbarui pada file SQL dan diinformasikan kepada anggota tim.
7. Jangan mengubah struktur tabel tanpa koordinasi dengan anggota yang bertanggung jawab atas database.
8. Gunakan nama variabel dan fungsi yang konsisten.
9. Jangan mengunggah `.env`, `node_modules`, atau file sensitif ke repository.

## 7. Workflow Git

Sebelum mulai mengerjakan fitur:

```bash
git pull origin main
```

Buat branch untuk fitur masing-masing:

```bash
git checkout -b feature/nama-fitur
```

Contoh:

```bash
git checkout -b feature/authentication
```

Setelah selesai:

```bash
git add .
git commit -m "feat: add authentication module"
git push origin feature/authentication
```

Selanjutnya buat Pull Request agar perubahan dapat diperiksa dan digabungkan ke branch utama.

## 8. Catatan Database untuk Kolaborasi

Setiap anggota tim memiliki database MySQL lokal masing-masing.

GitHub hanya menyimpan file konfigurasi struktur database dan data awal, bukan database MySQL yang sedang berjalan.

Jika terdapat perubahan struktur database:

1. Perbarui `schema.sql` atau tambahkan migration baru.
2. Commit perubahan ke repository.
3. Informasikan perubahan kepada anggota tim.
4. Anggota lain melakukan pull dan menerapkan perubahan database di lingkungan lokalnya.

---

**RentHouse Backend**  
Developed for Software Database Project.
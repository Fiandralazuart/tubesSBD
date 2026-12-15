# 🏠 Renthouse – Frontend

**Property Rental Management System**

Renthouse merupakan aplikasi berbasis web untuk pengelolaan penyewaan rumah yang menghubungkan administrator, pemilik properti, dan penyewa dalam satu platform terintegrasi.

Frontend Renthouse dikembangkan menggunakan Next.js, React, dan TypeScript dengan pendekatan modular untuk mempermudah pengembangan, pemeliharaan, serta kolaborasi antaranggota tim.

> 🚧 **Development Status:** This project is currently under development.

---

# 📑 Table of Contents

1. [Project Overview](#-project-overview)
2. [Tech Stack](#-tech-stack)
3. [Project Structure](#-project-structure)
4. [Folder Responsibilities](#-folder-responsibilities)
5. [User Roles & Permissions](#-user-roles--permissions)
6. [Application Architecture](#-application-architecture)
7. [Data Fetching & State Management](#-data-fetching--state-management)
8. [Form Handling & Validation](#-form-handling--validation)
9. [Authentication & Authorization](#-authentication--authorization)
10. [Installation & Setup](#-installation--setup)
11. [Development Guidelines](#-development-guidelines)
12. [Naming Convention](#-naming-convention)
13. [Git Workflow](#-git-workflow)

---

# 📌 Project Overview

Renthouse dirancang untuk menyediakan sistem pengelolaan penyewaan rumah dengan pembagian hak akses berdasarkan tiga jenis pengguna:

- **Admin:** Mengelola dan memantau keseluruhan sistem.
- **Pemilik (Owner):** Mengelola properti milik sendiri dan transaksi terkait.
- **Penyewa (Tenant):** Menjelajahi properti dan mengelola transaksi penyewaan pribadi.

Selain pengelolaan properti dan transaksi, aplikasi juga memiliki fitur pendukung berupa:

- User Management
- Property Management
- Rental Management
- Activity Log
- Database Security
- Backup & Recovery

Sistem menggunakan pendekatan **Role-Based Access Control (RBAC)** untuk membatasi akses berdasarkan otoritas masing-masing pengguna.

---

# 🛠️ Tech Stack

Teknologi yang digunakan dalam pengembangan frontend Renthouse.

| Technology               | Description                                              |
| ------------------------ | -------------------------------------------------------- |
| Next.js 16               | Framework utama berbasis React                           |
| React 19                 | Library untuk membangun antarmuka pengguna               |
| TypeScript               | Menambahkan type safety pada JavaScript                  |
| Tailwind CSS 4           | Utility-first CSS framework                              |
| shadcn/ui                | Komponen UI yang dapat dikustomisasi                     |
| Lucide React             | Library ikon                                             |
| Axios                    | HTTP client untuk komunikasi dengan backend              |
| TanStack React Query     | Server state management, fetching, caching, dan mutation |
| React Hook Form          | Pengelolaan state dan input form                         |
| Zod                      | Validasi dan definisi schema data                        |
| @hookform/resolvers      | Integrasi validasi Zod dengan React Hook Form            |
| Recharts                 | Visualisasi data dan grafik dashboard                    |
| Sonner                   | Notifikasi toast                                         |
| NextAuth.js              | Pengelolaan autentikasi dan session                      |
| Socket.IO Client         | Komunikasi realtime dengan backend                       |
| date-fns                 | Manipulasi dan formatting tanggal                        |
| next-themes              | Pengelolaan tema aplikasi                                |
| React Day Picker         | Komponen pemilihan tanggal                               |
| cmdk                     | Command menu dan pencarian                               |
| class-variance-authority | Pengelolaan variasi komponen                             |
| clsx                     | Penggabungan conditional class                           |
| tailwind-merge           | Menghindari konflik class Tailwind                       |
| tw-animate-css           | Animasi CSS                                              |
| Base UI                  | Primitive komponen antarmuka                             |

## Development Dependencies

| Package              | Description                       |
| -------------------- | --------------------------------- |
| ESLint               | Pemeriksaan kualitas kode         |
| eslint-config-next   | Konfigurasi ESLint untuk Next.js  |
| TypeScript           | Type checking dan compiler        |
| @types/node          | Type definitions Node.js          |
| @types/react         | Type definitions React            |
| @types/react-dom     | Type definitions React DOM        |
| Tailwind CSS         | Framework styling                 |
| @tailwindcss/postcss | Integrasi Tailwind dengan PostCSS |

---

# 📁 Project Structure

Struktur direktori utama frontend:

```text
frontend/
│
├── public/
│   ├── images/
│   ├── icons/
│   └── logo/
│
├── src/
│   │
│   ├── app/
│   │   ├── (auth)/
│   │   │   └── login/
│   │   │       └── page.tsx
│   │   │
│   │   ├── (dashboard)/
│   │   │   ├── admin/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── users/
│   │   │   │   ├── houses/
│   │   │   │   ├── rentals/
│   │   │   │   ├── activity-logs/
│   │   │   │   ├── database-security/
│   │   │   │   └── backup/
│   │   │   │
│   │   │   ├── owner/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── houses/
│   │   │   │   └── rentals/
│   │   │   │
│   │   │   └── tenant/
│   │   │       ├── dashboard/
│   │   │       ├── explore/
│   │   │       └── rentals/
│   │   │
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── common/
│   │   ├── hooks/
│   │   ├── ui/
│   │   └── view/
│   │
│   ├── config/
│   │   ├── navigation.ts
│   │   ├── site.ts
│   │   └── auth.ts
│   │
│   ├── layouts/
│   │   ├── admin-layout.tsx
│   │   ├── owner-layout.tsx
│   │   └── tenant-layout.tsx
│   │
│   ├── lib/
│   │   ├── axios.ts
│   │   ├── query-client.ts
│   │   └── utils.ts
│   │
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── house.service.ts
│   │   ├── rental.service.ts
│   │   ├── activity-log.service.ts
│   │   └── backup.service.ts
│   │
│   ├── types/
│   │   ├── auth.types.ts
│   │   ├── user.types.ts
│   │   ├── house.types.ts
│   │   ├── rental.types.ts
│   │   └── api.types.ts
│   │
│   └── middleware.ts
│
├── .env.local
├── components.json
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
├── postcss.config.mjs
└── tsconfig.json
```

Folder yang belum digunakan dapat dibuat ketika fitur terkait mulai dikembangkan.

---

# 📂 Folder Responsibilities

## 1. `public/`

Menyimpan aset statis yang digunakan oleh aplikasi.

Contoh:

- Logo Renthouse.
- Gambar properti.
- Ilustrasi.
- Ikon dan aset visual.

File dapat diakses secara langsung melalui URL berdasarkan nama file.

## 2. `src/app/`

Merupakan direktori utama routing menggunakan Next.js App Router.

Seluruh halaman aplikasi didefinisikan di sini.

| Directory            | Responsibility               |
| -------------------- | ---------------------------- |
| `(auth)`             | Halaman autentikasi          |
| `(dashboard)/admin`  | Halaman khusus administrator |
| `(dashboard)/owner`  | Halaman khusus pemilik       |
| `(dashboard)/tenant` | Halaman khusus penyewa       |

`page.tsx` digunakan untuk mendefinisikan halaman, sedangkan `layout.tsx` digunakan untuk menentukan layout.

Folder dengan tanda kurung seperti `(auth)` dan `(dashboard)` merupakan Route Group sehingga tidak muncul dalam URL.

## 3. `src/components/`

Menyimpan komponen antarmuka yang dapat digunakan kembali.

| Folder    | Responsibility                                             |
| --------- | ---------------------------------------------------------- |
| `common/` | Komponen umum seperti PageHeader, SearchBar, dan DataTable |
| `hooks/`  | Custom React Hooks yang berkaitan dengan interaksi UI      |
| `ui/`     | Komponen dasar shadcn/ui                                   |
| `view/`   | Komponen tampilan khusus fitur                             |

Contoh:

- Button
- Dialog
- DataTable
- SearchBar
- HouseCard
- RentalForm

Komponen yang dapat digunakan di berbagai halaman sebaiknya ditempatkan pada folder `common/` atau `ui/`, sedangkan komponen khusus fitur ditempatkan di `view/`.

## 4. `src/config/`

Menyimpan konfigurasi aplikasi yang digunakan secara global.

Contoh:

- `navigation.ts`: Konfigurasi menu navigasi berdasarkan role.
- `site.ts`: Informasi aplikasi dan konfigurasi umum.
- `auth.ts`: Konfigurasi autentikasi.

## 5. `src/layouts/`

Menyimpan kerangka tampilan dashboard berdasarkan role pengguna.

Contoh:

- `admin-layout.tsx`
- `owner-layout.tsx`
- `tenant-layout.tsx`

Layout mengatur:

- Sidebar.
- Navbar.
- Header.
- Area konten.
- Navigasi berdasarkan role.

## 6. `src/lib/`

Menyimpan konfigurasi library dan fungsi utility.

| File              | Responsibility                   |
| ----------------- | -------------------------------- |
| `axios.ts`        | Konfigurasi HTTP client          |
| `query-client.ts` | Konfigurasi TanStack React Query |
| `utils.ts`        | Fungsi helper umum               |

## 7. `src/services/`

Menyimpan seluruh fungsi komunikasi frontend dengan backend API.

| File                      | Responsibility                  |
| ------------------------- | ------------------------------- |
| `auth.service.ts`         | Login dan autentikasi           |
| `user.service.ts`         | Pengelolaan pengguna            |
| `house.service.ts`        | Pengelolaan properti            |
| `rental.service.ts`       | Pengelolaan transaksi penyewaan |
| `activity-log.service.ts` | Pengambilan data aktivitas      |
| `backup.service.ts`       | Pengelolaan backup dan recovery |

Service bertanggung jawab mengirim HTTP request dan mengembalikan data dari backend.

Business logic utama tetap berada di backend.

## 8. `src/types/`

Menyimpan definisi interface dan type TypeScript.

| File              | Responsibility               |
| ----------------- | ---------------------------- |
| `auth.types.ts`   | Tipe autentikasi dan session |
| `user.types.ts`   | Tipe pengguna                |
| `house.types.ts`  | Tipe properti                |
| `rental.types.ts` | Tipe penyewaan               |
| `api.types.ts`    | Tipe response API            |

Tujuannya menjaga konsistensi struktur data antarhalaman dan service.

## 9. `src/middleware.ts`

Digunakan untuk pemeriksaan akses awal berdasarkan autentikasi dan role pengguna.

Contoh:

- Admin diarahkan ke dashboard Admin.
- Pemilik diarahkan ke dashboard Pemilik.
- Penyewa diarahkan ke dashboard Penyewa.

Middleware frontend bukan pengganti otorisasi backend. Setiap endpoint tetap wajib melakukan pemeriksaan hak akses.

---

# 🔐 User Roles & Permissions

Renthouse menggunakan Role-Based Access Control (RBAC) dengan tiga role utama.

| Features                    |     Admin      |    Pemilik     |    Penyewa     |
| --------------------------- | :------------: | :------------: | :------------: |
| Dashboard                   |       ✅       |       ✅       |       ✅       |
| User Management             |       ✅       |       ❌       |       ❌       |
| Manage All Properties       |       ✅       |       ❌       |       ❌       |
| Manage Own Properties       |       ❌       |       ✅       |       ❌       |
| Explore Properties          |       ✅       |       ❌       |       ✅       |
| Manage All Rentals          |       ✅       |       ❌       |       ❌       |
| Manage Own Property Rentals |       ❌       |       ✅       |       ❌       |
| Manage Own Rentals          |       ❌       |       ❌       |       ✅       |
| Activity Log                | All Activities | Own Activities | Own Activities |
| Database Security           |       ✅       |       ❌       |       ❌       |
| Backup & Recovery           |       ✅       |       ❌       |       ❌       |

### Admin

Administrator memiliki otoritas tertinggi dalam sistem.

Fitur:

- Dashboard monitoring.
- Manajemen pengguna.
- Manajemen seluruh properti.
- Manajemen seluruh transaksi.
- Activity Log.
- Database Security.
- Backup & Recovery.

### Pemilik (Owner)

Pemilik hanya dapat mengelola properti yang dimilikinya.

Fitur:

- Dashboard pemilik.
- Manajemen properti sendiri.
- Pengelolaan permintaan penyewaan.
- Riwayat transaksi properti.
- Informasi aktivitas pribadi.

### Penyewa (Tenant)

Penyewa dapat mencari properti dan mengelola transaksi miliknya sendiri.

Fitur:

- Dashboard penyewa.
- Eksplorasi properti.
- Detail properti.
- Pengajuan penyewaan.
- Pengelolaan transaksi sendiri.
- Riwayat penyewaan.

---

# 🏗️ Application Architecture

Frontend berkomunikasi dengan backend menggunakan REST API.

Alur komunikasi aplikasi:

```text
              USER INTERFACE
                    |
                    v
               NEXT.JS PAGE
                    |
                    v
              CUSTOM HOOK
                    |
                    v
             REACT QUERY
                    |
                    v
                 SERVICE
                    |
                    v
                  AXIOS
                    |
                    v
              EXPRESS API
                    |
                    v
             AUTH & RBAC
                    |
                    v
               MYSQL DB
```

Pembagian tanggung jawab:

| Layer       | Responsibility                                      |
| ----------- | --------------------------------------------------- |
| Page        | Menampilkan halaman                                 |
| Components  | Membangun antarmuka                                 |
| Hooks       | Menghubungkan UI dengan pengelolaan state dan query |
| React Query | Mengelola server state                              |
| Services    | Mengelola request API                               |
| Axios       | Mengirim HTTP request                               |
| Backend     | Business logic dan otorisasi                        |
| Database    | Penyimpanan data                                    |

---

# 🔄 Data Fetching & State Management

Renthouse menggunakan TanStack React Query untuk mengelola data dari backend.

Fungsi utama:

- Fetching data.
- Caching.
- Refetching.
- Mutation.
- Loading state.
- Error handling.
- Invalidasi cache.

Contoh alur:

```text
Page
 |
 v
useHouses()
 |
 v
house.service.ts
 |
 v
Axios
 |
 v
Backend API
 |
 v
MySQL
```

Pengambilan data dilakukan melalui custom hook, sedangkan HTTP request ditempatkan di service.

Dengan pendekatan ini, komponen UI tidak perlu menampung seluruh logika request API.

---

# 📝 Form Handling & Validation

Pengelolaan form menggunakan:

- React Hook Form: Mengelola input dan state form.
- Zod: Mendefinisikan schema validasi.
- Hook Form Resolvers: Mengintegrasikan Zod dengan React Hook Form.

Contoh alur:

```text
User Input
    |
    v
React Hook Form
    |
    v
Zod Validation
    |
    v
Service API
    |
    v
Backend
```

Validasi frontend bertujuan meningkatkan pengalaman pengguna. Backend tetap wajib memvalidasi data sebelum menyimpannya ke database.

---

# 🔑 Authentication & Authorization

Autentikasi menggunakan NextAuth.js yang diintegrasikan dengan backend Express berbasis JWT.

Alur autentikasi:

```text
       USER LOGIN
            |
            v
      NEXTAUTH LOGIN
            |
            v
       EXPRESS API
            |
            v
    EMAIL & PASSWORD
       VALIDATION
            |
            v
       GENERATE JWT
            |
            v
     NEXTAUTH SESSION
            |
            v
     ROLE IDENTIFICATION
            |
      +-----+-----+
      |     |     |
      v     v     v
    ADMIN OWNER TENANT
```

Ketentuan keamanan:

1. JWT digunakan untuk autentikasi request.
2. Session digunakan untuk mengetahui identitas pengguna.
3. Role digunakan untuk menentukan akses navigasi.
4. Backend tetap memvalidasi token dan otorisasi setiap request.
5. Frontend tidak boleh menjadi satu-satunya lapisan keamanan.

---

# ⚙️ Installation & Setup

## Requirements

Pastikan perangkat sudah memiliki:

- Node.js.
- npm.
- Git.
- Backend Renthouse yang sudah berjalan.

## 1. Clone Repository

```bash
git clone <repository-url>
```

## 2. Masuk ke Direktori Frontend

```bash
cd frontend
```

## 3. Install Dependencies

```bash
npm install
```

## 4. Environment
# 🏠 Renthouse – Frontend

**Property Rental Management System**

Renthouse merupakan aplikasi berbasis web untuk pengelolaan penyewaan rumah yang menghubungkan administrator, pemilik properti, dan penyewa dalam satu platform terintegrasi.

Frontend Renthouse dikembangkan menggunakan Next.js, React, dan TypeScript dengan pendekatan modular untuk mempermudah pengembangan, pemeliharaan, serta kolaborasi antaranggota tim.

> 🚧 **Development Status:** This project is currently under development.

---

# 📑 Table of Contents

1. [Project Overview](#-project-overview)
2. [Tech Stack](#-tech-stack)
3. [Project Structure](#-project-structure)
4. [Folder Responsibilities](#-folder-responsibilities)
5. [User Roles & Permissions](#-user-roles--permissions)
6. [Application Architecture](#-application-architecture)
7. [Data Fetching & State Management](#-data-fetching--state-management)
8. [Form Handling & Validation](#-form-handling--validation)
9. [Authentication & Authorization](#-authentication--authorization)
10. [Installation & Setup](#-installation--setup)
11. [Development Guidelines](#-development-guidelines)
12. [Naming Convention](#-naming-convention)
13. [Git Workflow](#-git-workflow)

---

# 📌 Project Overview

Renthouse dirancang untuk menyediakan sistem pengelolaan penyewaan rumah dengan pembagian hak akses berdasarkan tiga jenis pengguna:

- **Admin:** Mengelola dan memantau keseluruhan sistem.
- **Pemilik (Owner):** Mengelola properti milik sendiri dan transaksi terkait.
- **Penyewa (Tenant):** Menjelajahi properti dan mengelola transaksi penyewaan pribadi.

Selain pengelolaan properti dan transaksi, aplikasi juga memiliki fitur pendukung berupa:

- User Management
- Property Management
- Rental Management
- Activity Log
- Database Security
- Backup & Recovery

Sistem menggunakan pendekatan **Role-Based Access Control (RBAC)** untuk membatasi akses berdasarkan otoritas masing-masing pengguna.

---

# 🛠️ Tech Stack

Teknologi yang digunakan dalam pengembangan frontend Renthouse.

| Technology | Description |
|---|---|
| Next.js 16 | Framework utama berbasis React |
| React 19 | Library untuk membangun antarmuka pengguna |
| TypeScript | Menambahkan type safety pada JavaScript |
| Tailwind CSS 4 | Utility-first CSS framework |
| shadcn/ui | Komponen UI yang dapat dikustomisasi |
| Lucide React | Library ikon |
| Axios | HTTP client untuk komunikasi dengan backend |
| TanStack React Query | Server state management, fetching, caching, dan mutation |
| React Hook Form | Pengelolaan state dan input form |
| Zod | Validasi dan definisi schema data |
| @hookform/resolvers | Integrasi validasi Zod dengan React Hook Form |
| Recharts | Visualisasi data dan grafik dashboard |
| Sonner | Notifikasi toast |
| NextAuth.js | Pengelolaan autentikasi dan session |
| Socket.IO Client | Komunikasi realtime dengan backend |
| date-fns | Manipulasi dan formatting tanggal |
| next-themes | Pengelolaan tema aplikasi |
| React Day Picker | Komponen pemilihan tanggal |
| cmdk | Command menu dan pencarian |
| class-variance-authority | Pengelolaan variasi komponen |
| clsx | Penggabungan conditional class |
| tailwind-merge | Menghindari konflik class Tailwind |
| tw-animate-css | Animasi CSS |
| Base UI | Primitive komponen antarmuka |

## Development Dependencies

| Package | Description |
|---|---|
| ESLint | Pemeriksaan kualitas kode |
| eslint-config-next | Konfigurasi ESLint untuk Next.js |
| TypeScript | Type checking dan compiler |
| @types/node | Type definitions Node.js |
| @types/react | Type definitions React |
| @types/react-dom | Type definitions React DOM |
| Tailwind CSS | Framework styling |
| @tailwindcss/postcss | Integrasi Tailwind dengan PostCSS |

---

# 📁 Project Structure

Struktur direktori utama frontend:

```text
frontend/
│
├── public/
│   ├── images/
│   ├── icons/
│   └── logo/
│
├── src/
│   │
│   ├── app/
│   │   ├── (auth)/
│   │   │   └── login/
│   │   │       └── page.tsx
│   │   │
│   │   ├── (dashboard)/
│   │   │   ├── admin/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── users/
│   │   │   │   ├── houses/
│   │   │   │   ├── rentals/
│   │   │   │   ├── activity-logs/
│   │   │   │   ├── database-security/
│   │   │   │   └── backup/
│   │   │   │
│   │   │   ├── owner/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── houses/
│   │   │   │   └── rentals/
│   │   │   │
│   │   │   └── tenant/
│   │   │       ├── dashboard/
│   │   │       ├── explore/
│   │   │       └── rentals/
│   │   │
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── common/
│   │   ├── hooks/
│   │   ├── ui/
│   │   └── view/
│   │
│   ├── config/
│   │   ├── navigation.ts
│   │   ├── site.ts
│   │   └── auth.ts
│   │
│   ├── layouts/
│   │   ├── admin-layout.tsx
│   │   ├── owner-layout.tsx
│   │   └── tenant-layout.tsx
│   │
│   ├── lib/
│   │   ├── axios.ts
│   │   ├── query-client.ts
│   │   └── utils.ts
│   │
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── house.service.ts
│   │   ├── rental.service.ts
│   │   ├── activity-log.service.ts
│   │   └── backup.service.ts
│   │
│   ├── types/
│   │   ├── auth.types.ts
│   │   ├── user.types.ts
│   │   ├── house.types.ts
│   │   ├── rental.types.ts
│   │   └── api.types.ts
│   │
│   └── middleware.ts
│
├── .env.local
├── components.json
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
├── postcss.config.mjs
└── tsconfig.json
```

Folder yang belum digunakan dapat dibuat ketika fitur terkait mulai dikembangkan.

---

# 📂 Folder Responsibilities

## 1. `public/`

Menyimpan aset statis yang digunakan oleh aplikasi.

Contoh:
- Logo Renthouse.
- Gambar properti.
- Ilustrasi.
- Ikon dan aset visual.

File dapat diakses secara langsung melalui URL berdasarkan nama file.

## 2. `src/app/`

Merupakan direktori utama routing menggunakan Next.js App Router.

Seluruh halaman aplikasi didefinisikan di sini.

| Directory | Responsibility |
|---|---|
| `(auth)` | Halaman autentikasi |
| `(dashboard)/admin` | Halaman khusus administrator |
| `(dashboard)/owner` | Halaman khusus pemilik |
| `(dashboard)/tenant` | Halaman khusus penyewa |

`page.tsx` digunakan untuk mendefinisikan halaman, sedangkan `layout.tsx` digunakan untuk menentukan layout.

Folder dengan tanda kurung seperti `(auth)` dan `(dashboard)` merupakan Route Group sehingga tidak muncul dalam URL.

## 3. `src/components/`

Menyimpan komponen antarmuka yang dapat digunakan kembali.

| Folder | Responsibility |
|---|---|
| `common/` | Komponen umum seperti PageHeader, SearchBar, dan DataTable |
| `hooks/` | Custom React Hooks yang berkaitan dengan interaksi UI |
| `ui/` | Komponen dasar shadcn/ui |
| `view/` | Komponen tampilan khusus fitur |

Contoh:
- Button
- Dialog
- DataTable
- SearchBar
- HouseCard
- RentalForm

Komponen yang dapat digunakan di berbagai halaman sebaiknya ditempatkan pada folder `common/` atau `ui/`, sedangkan komponen khusus fitur ditempatkan di `view/`.

## 4. `src/config/`

Menyimpan konfigurasi aplikasi yang digunakan secara global.

Contoh:
- `navigation.ts`: Konfigurasi menu navigasi berdasarkan role.
- `site.ts`: Informasi aplikasi dan konfigurasi umum.
- `auth.ts`: Konfigurasi autentikasi.

## 5. `src/layouts/`

Menyimpan kerangka tampilan dashboard berdasarkan role pengguna.

Contoh:
- `admin-layout.tsx`
- `owner-layout.tsx`
- `tenant-layout.tsx`

Layout mengatur:
- Sidebar.
- Navbar.
- Header.
- Area konten.
- Navigasi berdasarkan role.

## 6. `src/lib/`

Menyimpan konfigurasi library dan fungsi utility.

| File | Responsibility |
|---|---|
| `axios.ts` | Konfigurasi HTTP client |
| `query-client.ts` | Konfigurasi TanStack React Query |
| `utils.ts` | Fungsi helper umum |

## 7. `src/services/`

Menyimpan seluruh fungsi komunikasi frontend dengan backend API.

| File | Responsibility |
|---|---|
| `auth.service.ts` | Login dan autentikasi |
| `user.service.ts` | Pengelolaan pengguna |
| `house.service.ts` | Pengelolaan properti |
| `rental.service.ts` | Pengelolaan transaksi penyewaan |
| `activity-log.service.ts` | Pengambilan data aktivitas |
| `backup.service.ts` | Pengelolaan backup dan recovery |

Service bertanggung jawab mengirim HTTP request dan mengembalikan data dari backend.

Business logic utama tetap berada di backend.

## 8. `src/types/`

Menyimpan definisi interface dan type TypeScript.

| File | Responsibility |
|---|---|
| `auth.types.ts` | Tipe autentikasi dan session |
| `user.types.ts` | Tipe pengguna |
| `house.types.ts` | Tipe properti |
| `rental.types.ts` | Tipe penyewaan |
| `api.types.ts` | Tipe response API |

Tujuannya menjaga konsistensi struktur data antarhalaman dan service.

## 9. `src/middleware.ts`

Digunakan untuk pemeriksaan akses awal berdasarkan autentikasi dan role pengguna.

Contoh:
- Admin diarahkan ke dashboard Admin.
- Pemilik diarahkan ke dashboard Pemilik.
- Penyewa diarahkan ke dashboard Penyewa.

Middleware frontend bukan pengganti otorisasi backend. Setiap endpoint tetap wajib melakukan pemeriksaan hak akses.

---

# 🔐 User Roles & Permissions

Renthouse menggunakan Role-Based Access Control (RBAC) dengan tiga role utama.

| Features | Admin | Pemilik | Penyewa |
|---|:---:|:---:|:---:|
| Dashboard | ✅ | ✅ | ✅ |
| User Management | ✅ | ❌ | ❌ |
| Manage All Properties | ✅ | ❌ | ❌ |
| Manage Own Properties | ❌ | ✅ | ❌ |
| Explore Properties | ✅ | ❌ | ✅ |
| Manage All Rentals | ✅ | ❌ | ❌ |
| Manage Own Property Rentals | ❌ | ✅ | ❌ |
| Manage Own Rentals | ❌ | ❌ | ✅ |
| Activity Log | All Activities | Own Activities | Own Activities |
| Database Security | ✅ | ❌ | ❌ |
| Backup & Recovery | ✅ | ❌ | ❌ |

### Admin

Administrator memiliki otoritas tertinggi dalam sistem.

Fitur:
- Dashboard monitoring.
- Manajemen pengguna.
- Manajemen seluruh properti.
- Manajemen seluruh transaksi.
- Activity Log.
- Database Security.
- Backup & Recovery.

### Pemilik (Owner)

Pemilik hanya dapat mengelola properti yang dimilikinya.

Fitur:
- Dashboard pemilik.
- Manajemen properti sendiri.
- Pengelolaan permintaan penyewaan.
- Riwayat transaksi properti.
- Informasi aktivitas pribadi.

### Penyewa (Tenant)

Penyewa dapat mencari properti dan mengelola transaksi miliknya sendiri.

Fitur:
- Dashboard penyewa.
- Eksplorasi properti.
- Detail properti.
- Pengajuan penyewaan.
- Pengelolaan transaksi sendiri.
- Riwayat penyewaan.

---

# 🏗️ Application Architecture

Frontend berkomunikasi dengan backend menggunakan REST API.

Alur komunikasi aplikasi:

```text
              USER INTERFACE
                    |
                    v
               NEXT.JS PAGE
                    |
                    v
              CUSTOM HOOK
                    |
                    v
             REACT QUERY
                    |
                    v
                 SERVICE
                    |
                    v
                  AXIOS
                    |
                    v
              EXPRESS API
                    |
                    v
             AUTH & RBAC
                    |
                    v
               MYSQL DB
```

Pembagian tanggung jawab:

| Layer | Responsibility |
|---|---|
| Page | Menampilkan halaman |
| Components | Membangun antarmuka |
| Hooks | Menghubungkan UI dengan pengelolaan state dan query |
| React Query | Mengelola server state |
| Services | Mengelola request API |
| Axios | Mengirim HTTP request |
| Backend | Business logic dan otorisasi |
| Database | Penyimpanan data |

---

# 🔄 Data Fetching & State Management

Renthouse menggunakan TanStack React Query untuk mengelola data dari backend.

Fungsi utama:
- Fetching data.
- Caching.
- Refetching.
- Mutation.
- Loading state.
- Error handling.
- Invalidasi cache.

Contoh alur:

```text
Page
 |
 v
useHouses()
 |
 v
house.service.ts
 |
 v
Axios
 |
 v
Backend API
 |
 v
MySQL
```

Pengambilan data dilakukan melalui custom hook, sedangkan HTTP request ditempatkan di service.

Dengan pendekatan ini, komponen UI tidak perlu menampung seluruh logika request API.

---

# 📝 Form Handling & Validation

Pengelolaan form menggunakan:

- React Hook Form: Mengelola input dan state form.
- Zod: Mendefinisikan schema validasi.
- Hook Form Resolvers: Mengintegrasikan Zod dengan React Hook Form.

Contoh alur:

```text
User Input
    |
    v
React Hook Form
    |
    v
Zod Validation
    |
    v
Service API
    |
    v
Backend
```

Validasi frontend bertujuan meningkatkan pengalaman pengguna. Backend tetap wajib memvalidasi data sebelum menyimpannya ke database.

---

# 🔑 Authentication & Authorization

Autentikasi menggunakan NextAuth.js yang diintegrasikan dengan backend Express berbasis JWT.

Alur autentikasi:

```text
       USER LOGIN
            |
            v
      NEXTAUTH LOGIN
            |
            v
       EXPRESS API
            |
            v
    EMAIL & PASSWORD
       VALIDATION
            |
            v
       GENERATE JWT
            |
            v
     NEXTAUTH SESSION
            |
            v
     ROLE IDENTIFICATION
            |
      +-----+-----+
      |     |     |
      v     v     v
    ADMIN OWNER TENANT
```

Ketentuan keamanan:

1. JWT digunakan untuk autentikasi request.
2. Session digunakan untuk mengetahui identitas pengguna.
3. Role digunakan untuk menentukan akses navigasi.
4. Backend tetap memvalidasi token dan otorisasi setiap request.
5. Frontend tidak boleh menjadi satu-satunya lapisan keamanan.

---

# ⚙️ Installation & Setup

## Requirements

Pastikan perangkat sudah memiliki:

- Node.js.
- npm.
- Git.
- Backend Renthouse yang sudah berjalan.

## 1. Clone Repository

```bash
git clone <repository-url>
```

## 2. Masuk ke Direktori Frontend

```bash
cd frontend
```

## 3. Install Dependencies

```bash
npm install
```

## 4. Environment
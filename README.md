# Backup & Recovery RentHouse

Dokumen ini menjelaskan konsep, cara kerja, dan cara menjalankan sistem backup dan recovery database `renthouse_db` di **Linux** dan **Windows**.

## 1. Tujuan

Kalau data hilang (tabel terhapus, salah update, disk rusak), database harus bisa dikembalikan ke kondisi **sesaat sebelum kejadian**, dengan kehilangan data sesedikit mungkin.

| Istilah | Arti | Target kita |
|---|---|---|
| RPO (Recovery Point Objective) | Batas data yang boleh hilang | 15 menit |
| RTO (Recovery Time Objective) | Batas waktu sampai database pulih | 30 menit |

## 2. Konsep

Sistem memakai dua file yang saling melengkapi:

| | Full backup (`.sql.gz`) | Binlog (`binlog.00000X`) |
|---|---|---|
| Analogi | Foto seluruh database pada satu saat | Rekaman semua perubahan setelah foto |
| Isi | Struktur tabel + seluruh data | Setiap INSERT/UPDATE/DELETE/DROP |
| Dibuat oleh | `npm run backup:full` | MySQL otomatis, disalin `npm run backup:binlog` |
| Dibuat kapan | Seminggu sekali | Disalin tiap 15 menit |
| Format | Teks SQL terkompres | Biner (baca dengan `mysqlbinlog`) |

Recovery = **pulihkan foto, lalu putar ulang rekaman** sampai tepat sebelum bencana. Teknik ini disebut *Point-in-Time Recovery* (PITR).

```
 Minggu 02:00        Senin ........ Rabu 10:37        Rabu 10:40
 [FULL BACKUP] ---- binlog terus tercatat ---- [BENCANA] ---- [RECOVERY]
      |                                             |             |
 foto database                       DROP TABLE / data rusak   1) pulihkan foto
 + catat posisi binlog                                         2) putar binlog sampai
                                                                  sebelum bencana
```

Binlog hanya **disalin** saat backup, dan **dibaca/diputar ulang** saat recovery.

## 3. Cara kerja backup

**Full backup** (`npm run backup:full`):
1. Menjalankan `mysqldump --single-transaction --routines --triggers --flush-logs --source-data=2`.
   `--single-transaction` menjaga data konsisten tanpa mengunci tabel (database tetap bisa dipakai).
   `--source-data=2` menulis posisi binlog ke dalam dump sebagai komentar `CHANGE MASTER TO`.
2. Hasilnya dikompres gzip, disimpan di `storage/full/renthouse_full_<tanggal>.sql.gz`.
3. File full backup yang lebih tua dari 14 hari dihapus otomatis.

**Backup binlog** (`npm run backup:binlog`):
1. Menjalankan `FLUSH BINARY LOGS` supaya file binlog yang sedang aktif ditutup dan perubahan terbaru masuk file yang bisa disalin.
2. Menyalin semua binlog yang sudah tertutup dan belum ada di `storage/binlog/` melalui koneksi TCP (`mysqlbinlog --read-from-remote-server`), sehingga tidak perlu akses ke folder data MySQL.

Setiap eksekusi dicatat di `storage/backup.log` (`OK` atau `GAGAL`).

## 4. Prasyarat

Berlaku untuk Linux dan Windows:
- MySQL **8.x** (bukan MariaDB). Cek: `SELECT VERSION();`
- Binary log aktif dengan format ROW. Cek:
  ```sql
  SHOW VARIABLES LIKE 'log_bin';        -- ON
  SHOW VARIABLES LIKE 'binlog_format';  -- ROW
  ```
  (MySQL 8 menyalakannya secara default.)
- Node.js dan npm.
- `mysqldump` dan `mysqlbinlog` dapat dijalankan dari terminal (ada di PATH).
  Linux: biasanya sudah ada. Windows: tambahkan folder `bin` MySQL (misalnya `C:\Program Files\MySQL\MySQL Server 8.0\bin`) ke PATH, lalu cek `mysqldump --version`.

Atur masa simpan binlog di MySQL menjadi 14 hari:
```sql
SET PERSIST binlog_expire_logs_seconds = 1209600;
```

## 5. Persiapan (sekali saja)

**a. Buat akun backup** (hak minimal, tidak memakai root). Jalankan di MySQL sebagai admin:
```sql
CREATE ROLE 'backup';
GRANT SELECT, SHOW VIEW, TRIGGER, EVENT, RELOAD, PROCESS,
      REPLICATION CLIENT, REPLICATION SLAVE ON *.* TO 'backup';
CREATE USER 'backup_user'@'localhost' IDENTIFIED BY 'Backup123';
GRANT 'backup' TO 'backup_user'@'localhost';
SET DEFAULT ROLE 'backup' TO 'backup_user'@'localhost';
```
Akun ini hanya boleh membaca dan menyalin. Ia tidak bisa menghapus atau mengubah data.

**b. Isi `backend/.env`** (file ini tidak masuk Git):
```
DB_HOST=localhost
DB_PORT=3306
DB_NAME=renthouse_db
DB_BACKUP_USER=backup_user
DB_BACKUP_PASSWORD=Backup123
```

**c. Pasang dependensi:**
```
cd backend
npm install
```

## 6. Menjalankan backup

Perintahnya sama di Linux dan Windows (jalankan dari folder `backend`):
```
npm run backup:full
npm run backup:binlog
```

Hasil ada di `backend/database/backup/storage/` (dibuat otomatis, tidak masuk Git):
```
storage/
├── full/        file .sql.gz
├── binlog/      salinan binlog.00000X
└── backup.log   riwayat backup
```

Cek hasil terakhir:
- Linux: `tail -5 database/backup/storage/backup.log`
- Windows (PowerShell): `Get-Content database\backup\storage\backup.log -Tail 5`

## 7. Penjadwalan otomatis

| Waktu | Perintah | Tujuan |
|---|---|---|
| Minggu 02:00 | `backup:full` | klon mingguan |
| Tiap 15 menit | `backup:binlog` | RPO 15 menit |

**Linux (cron)**

Pasang dan nyalakan cron (Arch: `sudo pacman -S cronie`; Debian/Ubuntu sudah ada), lalu:
```
sudo systemctl enable --now cronie
env EDITOR=nano crontab -e
```
Tambahkan (ubah path sesuai laptopmu):
```
*/15 * * * * cd /path/ke/tubesSBD/backend && /usr/bin/npm run -s backup:binlog >> database/backup/storage/cron.log 2>&1
0 2 * * 0 cd /path/ke/tubesSBD/backend && /usr/bin/npm run -s backup:full >> database/backup/storage/cron.log 2>&1
```
Periksa dengan `crontab -l`.

**Windows (Task Scheduler)**

Buka Command Prompt, lalu ubah `C:\path\ke\tubesSBD\backend` sesuai lokasimu:
```
schtasks /Create /SC MINUTE /MO 15 /TN "RentHouse Binlog Backup" /TR "cmd /c cd /d C:\path\ke\tubesSBD\backend && npm run backup:binlog"
schtasks /Create /SC WEEKLY /D SUN /ST 02:00 /TN "RentHouse Full Backup" /TR "cmd /c cd /d C:\path\ke\tubesSBD\backend && npm run backup:full"
```
Periksa dengan `schtasks /Query /TN "RentHouse Binlog Backup"`.

Catatan: jadwal hanya berjalan saat komputer menyala.

## 8. Recovery

Contoh skenario: tabel `sewa` terhapus (`DROP TABLE sewa`).

**Langkah 0: amankan binlog terbaru.** Tutup binlog aktif dan salin:
```
mysql -u root -p -e "FLUSH BINARY LOGS;"
npm run backup:binlog
```

**Langkah 1: tentukan titik awal.** Ambil posisi binlog dari full backup yang dipakai:
- Linux: `zcat <file.sql.gz> | grep "CHANGE MASTER"`
- Windows: `node -e "process.stdin.pipe(require('zlib').createGunzip()).pipe(process.stdout)" < <file.sql.gz> | findstr "CHANGE MASTER"`

Hasilnya misalnya `MASTER_LOG_FILE='binlog.000005', MASTER_LOG_POS=157`. Angka `157` adalah titik awal.

**Langkah 2: tentukan titik akhir** (posisi tepat sebelum bencana). Baca binlog dalam bentuk teks:
```
mysqlbinlog -v --base64-output=DECODE-ROWS database/backup/storage/binlog/binlog.000005
```
Cari baris `DROP TABLE`. Angka `# at <posisi>` tepat di atas peristiwa itu adalah titik akhir. Berhenti sebelum posisi tersebut.

**Langkah 3: pulihkan foto (full backup).** Cara ini bekerja di Linux maupun Windows (di Windows, jalankan di Command Prompt, bukan PowerShell, karena memakai `<`):
```
node -e "process.stdin.pipe(require('zlib').createGunzip()).pipe(process.stdout)" < database/backup/storage/full/<file>.sql.gz | mysql -u root -p
```
(Di Linux boleh juga: `zcat <file>.sql.gz | sudo mysql`.)

**Langkah 4: putar ulang rekaman sampai sebelum bencana:**
```
mysqlbinlog --start-position=<awal> --stop-position=<akhir> database/backup/storage/binlog/binlog.00000X | mysql -u root -p
```
Jika rentang meliputi beberapa file binlog, jalankan berurutan: file pertama dari `--start-position`, file berikutnya tanpa opsi posisi, file terakhir dengan `--stop-position`.

**Langkah 5: verifikasi.**
```sql
SELECT COUNT(*) FROM renthouse_db.sewa;
CHECKSUM TABLE renthouse_db.pengguna, renthouse_db.rumah, renthouse_db.sewa, renthouse_db.log_aktivitas;
```
Bandingkan dengan angka sebelum bencana. Checksum yang sama berarti isi tabel identik.

## 9. Kebijakan backup (3-2-1)

| Komponen | Rencana |
|---|---|
| Full | Minggu 02:00, hot backup (database tetap melayani) |
| Diferensial | Senin sampai Sabtu: semua binlog sejak full, tersedia karena retensi 14 hari |
| Inkremental | Tiap 15 menit: salin binlog |
| Retensi | Full 14 hari; binlog di MySQL 14 hari |
| 3 salinan | database aktif + folder `storage` + salinan di luar laptop |
| 2 media | disk laptop + disk eksternal |
| 1 offsite | cloud (rencana, belum otomatis) |

## 10. Keamanan

- Akun `backup_user` memakai prinsip *least privilege* lewat role `backup`.
- Password disimpan di `.env`, tidak ada di kode.
- Isi dump memuat data pengguna (hash password). Folder `storage/` dan `*.sql.gz` sudah di `.gitignore`, **jangan di-commit**.

## 11. Pemecahan masalah

| Gejala | Penyebab umum |
|---|---|
| `Access denied ... (using password: NO)` | `.env` tidak terbaca. Pastikan file ada di folder `backend` dan jalankan dari sana |
| `mysqldump` / `mysqlbinlog` tidak ditemukan | Belum ada di PATH |
| Log `GAGAL mysqldump gagal (kode 2)` | Password atau akun backup salah |
| Cron tidak jalan | Layanan cron belum aktif: `systemctl is-active cronie` |
| Restore bilang database sudah ada | Aman. Dump memakai `CREATE TABLE`/`DROP TABLE IF EXISTS` untuk menimpa isinya |

## 12. Batasan

- Diuji dengan data kecil (seed). Waktu backup dan restore pada data besar belum diukur.
- Penjadwalan hanya berjalan saat komputer menyala.
- Salinan di luar laptop (disk eksternal dan cloud) masih berupa rencana.
- Langkah Windows dirancang agar kompatibel, tetapi belum diuji langsung.

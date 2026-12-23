CREATE DATABASE IF NOT EXISTS renthouse_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE renthouse_db;
-- TABEL PENGGUNA
CREATE TABLE IF NOT EXISTS pengguna (
	id_pengguna BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
	nama VARCHAR(100) NOT NULL,
	surel VARCHAR(150) NOT NULL UNIQUE,
	kata_sandi VARCHAR(255) NOT NULL,
	no_telepon VARCHAR(20) NOT NULL,
	alamat TEXT,
	peran ENUM('ADMIN', 'PEMILIK', 'PENYEWA') NOT NULL,
	dibuat_pada DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB;
-- TABEL RUMAH
CREATE TABLE IF NOT EXISTS rumah (
	id_rumah BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
	id_pengguna BIGINT UNSIGNED NOT NULL,
	nama_properti VARCHAR(150) NOT NULL,
	kota VARCHAR(100) NOT NULL,
	alamat TEXT NOT NULL,
	harga_per_malam DECIMAL(12, 2) NOT NULL,
	tipe ENUM('RUMAH', 'VILA', 'APARTEMEN', 'PAVILIUN') NOT NULL,
	status_publikasi BOOLEAN NOT NULL DEFAULT FALSE,
	dibuat_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT fk_rumah_pengguna FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_pengguna) ON UPDATE CASCADE ON DELETE RESTRICT,
	CONSTRAINT chk_rumah_harga CHECK (harga_per_malam > 0),
	INDEX idx_rumah_kota (kota),
	INDEX idx_rumah_publikasi (status_publikasi)
) ENGINE = InnoDB;
-- TABEL SEWA
CREATE TABLE IF NOT EXISTS sewa (
	id_sewa BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
	id_pengguna BIGINT UNSIGNED NOT NULL,
	id_rumah BIGINT UNSIGNED NOT NULL,
	tanggal_mulai DATE NOT NULL,
	tanggal_selesai DATE NOT NULL,
	jumlah_malam INT UNSIGNED NOT NULL,A
	total_harga DECIMAL(15, 2) NOT NULL,
	status_sewa ENUM(
		'MENUNGGU',
		'DISETUJUI',
		'BERLANGSUNG',
		'SELESAI',
		'DIBATALKAN'
	) NOT NULL DEFAULT 'MENUNGGU',
	status_pengembalian ENUM(
		'TIDAK_ADA',
		'MENUNGGU',
		'DIKEMBALIKAN'
	) NOT NULL DEFAULT 'TIDAK_ADA',
	jumlah_pengembalian DECIMAL(15, 2) NOT NULL DEFAULT 0,
	alasan_pembatalan TEXT,
	dibuat_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT fk_sewa_pengguna FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_pengguna) ON UPDATE CASCADE ON DELETE RESTRICT,
	CONSTRAINT fk_sewa_rumah FOREIGN KEY (id_rumah) REFERENCES rumah(id_rumah) ON UPDATE CASCADE ON DELETE RESTRICT,
	CONSTRAINT chk_sewa_tanggal CHECK (tanggal_selesai > tanggal_mulai),
	CONSTRAINT chk_sewa_malam CHECK (jumlah_malam > 0),
	CONSTRAINT chk_sewa_harga CHECK (total_harga >= 0),
	INDEX idx_sewa_status (status_sewa),
	INDEX idx_sewa_tanggal (tanggal_mulai, tanggal_selesai)
) ENGINE = InnoDB;
-- TABEL LOG AKTIVITAS
CREATE TABLE IF NOT EXISTS log_aktivitas (
	id_log BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
	id_pengguna BIGINT UNSIGNED NOT NULL,
	aktivitas VARCHAR(100) NOT NULL,
	tabel_terkait VARCHAR(100),
	id_data BIGINT UNSIGNED,
	dibuat_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT fk_log_pengguna FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_pengguna) ON UPDATE CASCADE ON DELETE RESTRICT,
	INDEX idx_log_pengguna (id_pengguna),
	INDEX idx_log_dibuat (dibuat_pada)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS backup_logs (
    id_backup BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nama_file VARCHAR(255) NOT NULL,
    lokasi_storage VARCHAR(500) NOT NULL,
    ukuran_file BIGINT UNSIGNED NOT NULL,
    tipe_backup ENUM('MANUAL', 'AUTO') NOT NULL DEFAULT 'AUTO',
    status ENUM('SUCCESS', 'FAILED') NOT NULL DEFAULT 'SUCCESS',
    dibuat_pada DATETIME DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY unique_backup_storage (lokasi_storage),
    INDEX idx_backup_dibuat_pada (dibuat_pada)
) ENGINE=InnoDB;
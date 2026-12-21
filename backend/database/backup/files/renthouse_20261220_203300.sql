-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: 127.0.0.1    Database: renthouse_db
-- ------------------------------------------------------
-- Server version	9.7.4
/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */
;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */
;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */
;
/*!50503 SET NAMES utf8mb4 */
;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */
;
/*!40103 SET TIME_ZONE='+00:00' */
;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */
;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */
;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */
;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */
;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN = 0;
--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED =
	/*!80000 '+'*/
	'';
--
-- Table structure for table `log_aktivitas`
--

DROP TABLE IF EXISTS `log_aktivitas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */
;
/*!50503 SET character_set_client = utf8mb4 */
;
CREATE TABLE `log_aktivitas` (
	`id_log` bigint unsigned NOT NULL AUTO_INCREMENT,
	`id_pengguna` bigint unsigned NOT NULL,
	`aktivitas` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
	`tabel_terkait` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	`id_data` bigint unsigned DEFAULT NULL,
	`dibuat_pada` datetime DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id_log`),
	KEY `idx_log_pengguna` (`id_pengguna`),
	KEY `idx_log_dibuat` (`dibuat_pada`),
	CONSTRAINT `fk_log_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 3 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */
;
--
-- Dumping data for table `log_aktivitas`
--

LOCK TABLES `log_aktivitas` WRITE;
/*!40000 ALTER TABLE `log_aktivitas` DISABLE KEYS */
;
INSERT INTO `log_aktivitas`
VALUES (
		1,
		1,
		'Memperbarui data pengguna Administrator',
		'pengguna',
		1,
		'2026-12-20 12:29:15'
	),
(
		2,
		3,
		'Mengajukan penyewaan rumah',
		'sewa',
		1,
		'2026-12-20 12:59:24'
	);
/*!40000 ALTER TABLE `log_aktivitas` ENABLE KEYS */
;
UNLOCK TABLES;
--
-- Table structure for table `pengguna`
--

DROP TABLE IF EXISTS `pengguna`;
/*!40101 SET @saved_cs_client     = @@character_set_client */
;
/*!50503 SET character_set_client = utf8mb4 */
;
CREATE TABLE `pengguna` (
	`id_pengguna` bigint unsigned NOT NULL AUTO_INCREMENT,
	`nama` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
	`surel` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
	`kata_sandi` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
	`no_telepon` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
	`alamat` text COLLATE utf8mb4_unicode_ci,
	`peran` enum('ADMIN', 'PEMILIK', 'PENYEWA') COLLATE utf8mb4_unicode_ci NOT NULL,
	`dibuat_pada` datetime DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id_pengguna`),
	UNIQUE KEY `surel` (`surel`)
) ENGINE = InnoDB AUTO_INCREMENT = 4 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */
;
--
-- Dumping data for table `pengguna`
--

LOCK TABLES `pengguna` WRITE;
/*!40000 ALTER TABLE `pengguna` DISABLE KEYS */
;
INSERT INTO `pengguna`
VALUES (
		1,
		'yogmbut',
		'admin@renthouse.com',
		'$2b$10$j/yO871Nq1xtFbTirDg9X.NPh7KaQMyAmIqjOFdP6TqNLIl/Ptwwu',
		'081234567890',
		'Surabaya',
		'ADMIN',
		'2026-12-20 11:47:10'
	),
(
		2,
		'Pemilik Rumah',
		'owner@renthouse.com',
		'$2b$10$j/yO871Nq1xtFbTirDg9X.NPh7KaQMyAmIqjOFdP6TqNLIl/Ptwwu',
		'081234567891',
		'Surabaya',
		'PEMILIK',
		'2026-12-20 11:47:10'
	),
(
		3,
		'Penyewa Rumah',
		'tenant@renthouse.com',
		'$2b$10$j/yO871Nq1xtFbTirDg9X.NPh7KaQMyAmIqjOFdP6TqNLIl/Ptwwu',
		'081234567892',
		'Sidoarjo',
		'PENYEWA',
		'2026-12-20 11:47:10'
	);
/*!40000 ALTER TABLE `pengguna` ENABLE KEYS */
;
UNLOCK TABLES;
--
-- Table structure for table `rumah`
--

DROP TABLE IF EXISTS `rumah`;
/*!40101 SET @saved_cs_client     = @@character_set_client */
;
/*!50503 SET character_set_client = utf8mb4 */
;
CREATE TABLE `rumah` (
	`id_rumah` bigint unsigned NOT NULL AUTO_INCREMENT,
	`id_pengguna` bigint unsigned NOT NULL,
	`nama_properti` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
	`kota` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
	`alamat` text COLLATE utf8mb4_unicode_ci NOT NULL,
	`harga_per_malam` decimal(12, 2) NOT NULL,
	`tipe` enum('RUMAH', 'VILA', 'APARTEMEN', 'PAVILIUN') COLLATE utf8mb4_unicode_ci NOT NULL,
	`status_publikasi` tinyint(1) NOT NULL DEFAULT '0',
	`dibuat_pada` datetime DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id_rumah`),
	KEY `fk_rumah_pengguna` (`id_pengguna`),
	KEY `idx_rumah_kota` (`kota`),
	KEY `idx_rumah_publikasi` (`status_publikasi`),
	CONSTRAINT `fk_rumah_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE RESTRICT ON UPDATE CASCADE,
	CONSTRAINT `chk_rumah_harga` CHECK ((`harga_per_malam` > 0))
) ENGINE = InnoDB AUTO_INCREMENT = 4 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */
;
--
-- Dumping data for table `rumah`
--

LOCK TABLES `rumah` WRITE;
/*!40000 ALTER TABLE `rumah` DISABLE KEYS */
;
INSERT INTO `rumah`
VALUES (
		1,
		2,
		'Rumah Minimalis Surabaya',
		'Surabaya',
		'Jl. Ahmad Yani No. 10',
		350000.00,
		'RUMAH',
		1,
		'2026-12-20 11:47:10'
	),
(
		2,
		2,
		'Villa Keluarga',
		'Malang',
		'Jl. Raya Batu No. 20',
		750000.00,
		'VILA',
		1,
		'2026-12-20 11:47:10'
	),
(
		3,
		2,
		'Apartemen Modern',
		'Surabaya',
		'Jl. Pemuda No. 15',
		500000.00,
		'APARTEMEN',
		1,
		'2026-12-20 11:47:10'
	);
/*!40000 ALTER TABLE `rumah` ENABLE KEYS */
;
UNLOCK TABLES;
--
-- Table structure for table `sewa`
--

DROP TABLE IF EXISTS `sewa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */
;
/*!50503 SET character_set_client = utf8mb4 */
;
CREATE TABLE `sewa` (
	`id_sewa` bigint unsigned NOT NULL AUTO_INCREMENT,
	`id_pengguna` bigint unsigned NOT NULL,
	`id_rumah` bigint unsigned NOT NULL,
	`tanggal_mulai` date NOT NULL,
	`tanggal_selesai` date NOT NULL,
	`jumlah_malam` int unsigned NOT NULL,
	`total_harga` decimal(15, 2) NOT NULL,
	`status_sewa` enum(
		'MENUNGGU',
		'DISETUJUI',
		'BERLANGSUNG',
		'SELESAI',
		'DIBATALKAN'
	) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'MENUNGGU',
	`status_pengembalian` enum('TIDAK_ADA', 'MENUNGGU', 'DIKEMBALIKAN') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'TIDAK_ADA',
	`jumlah_pengembalian` decimal(15, 2) NOT NULL DEFAULT '0.00',
	`alasan_pembatalan` text COLLATE utf8mb4_unicode_ci,
	`dibuat_pada` datetime DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (`id_sewa`),
	KEY `fk_sewa_pengguna` (`id_pengguna`),
	KEY `fk_sewa_rumah` (`id_rumah`),
	KEY `idx_sewa_status` (`status_sewa`),
	KEY `idx_sewa_tanggal` (`tanggal_mulai`, `tanggal_selesai`),
	CONSTRAINT `fk_sewa_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE RESTRICT ON UPDATE CASCADE,
	CONSTRAINT `fk_sewa_rumah` FOREIGN KEY (`id_rumah`) REFERENCES `rumah` (`id_rumah`) ON DELETE RESTRICT ON UPDATE CASCADE,
	CONSTRAINT `chk_sewa_harga` CHECK ((`total_harga` >= 0)),
	CONSTRAINT `chk_sewa_malam` CHECK ((`jumlah_malam` > 0)),
	CONSTRAINT `chk_sewa_tanggal` CHECK ((`tanggal_selesai` > `tanggal_mulai`))
) ENGINE = InnoDB AUTO_INCREMENT = 2 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */
;
--
-- Dumping data for table `sewa`
--

LOCK TABLES `sewa` WRITE;
/*!40000 ALTER TABLE `sewa` DISABLE KEYS */
;
INSERT INTO `sewa`
VALUES (
		1,
		3,
		1,
		'2026-12-21',
		'2026-12-22',
		1,
		350000.00,
		'MENUNGGU',
		'TIDAK_ADA',
		0.00,
		NULL,
		'2026-12-20 12:59:24'
	);
/*!40000 ALTER TABLE `sewa` ENABLE KEYS */
;
UNLOCK TABLES;
--
-- Dumping routines for database 'renthouse_db'
--
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */
;
/*!40101 SET SQL_MODE=@OLD_SQL_MODE */
;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */
;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */
;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */
;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */
;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */
;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */
;
-- Dump completed on 2026-12-20 20:33:28
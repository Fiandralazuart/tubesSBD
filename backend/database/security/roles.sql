-- create role
CREATE ROLE IF NOT EXISTS 'admin';
CREATE ROLE IF NOT EXISTS 'pemilik';
CREATE ROLE IF NOT EXISTS 'penyewa';
-- === otorisasi admin === 
-- table pengguna
GRANT SELECT (
		id_pengguna,
		nama,
		surel,
		no_telepon,
		alamat,
		peran,
		dibuat_pada
	) ON renthouse_db.pengguna TO 'admin';
GRANT INSERT,
	UPDATE,
	DELETE ON renthouse_db.pengguna TO "admin";
-- table rumah
GRANT SELECT,
	INSERT,
	UPDATE,
	DELETE ON renthouse_db.rumah TO "admin";
-- table sewa
GRANT SELECT,
	INSERT,
	UPDATE,
	DELETE ON renthouse_db.sewa TO "admin";
-- table activity
GRANT SELECT ON renthouse_db.log_aktivitas TO 'admin';
-- === otorisasi pemilik ===
-- table pengguna (profil milik sendiri)
GRANT SELECT (
		id_pengguna,
		nama,
		surel,
		kata_sandi,
		no_telepon,
		alamat,
		peran,
		dibuat_pada
	) ON renthouse_db.pengguna TO "pemilik";
GRANT UPDATE (
		nama,
		surel,
		kata_sandi,
		no_telepon,
		alamat
	) ON renthouse_db.pengguna TO "pemilik";
-- table rumah
GRANT SELECT,
	INSERT,
	UPDATE,
	DELETE ON renthouse_db.rumah TO "pemilik";
-- table sewa
GRANT SELECT,
	UPDATE ON renthouse_db.sewa TO "pemilik";
GRANT SELECT,
	INSERT ON renthouse_db.log_aktivitas TO 'test_admin' @'localhost';
GRANT SELECT (id_pengguna, nama) ON renthouse_db.pengguna TO 'pemilik' @'%';
-- === otorisasi penyewa ===
-- table pengguna (profil milik sendiri)
GRANT SELECT (
		id_pengguna,
		nama,
		surel,
		kata_sandi,
		no_telepon,
		alamat,
		peran,
		dibuat_pada
	) ON renthouse_db.pengguna TO "penyewa";
GRANT UPDATE (
		nama,
		surel,
		kata_sandi,
		no_telepon,
		alamat
	) ON renthouse_db.pengguna TO "penyewa";
-- table rumah
GRANT SELECT on renthouse_db.rumah to "penyewa";
-- table sewa
GRANT SELECT,
	INSERT,
	UPDATE on renthouse_db.sewa to "penyewa";
-- table activity
GRANT INSERT ON renthouse_db.log_aktivitas TO "pemilik";
GRANT INSERT ON renthouse_db.log_aktivitas TO "penyewa";
-- membuat akun sql
-- Akun pengujian ADMIN
CREATE USER 'test_admin' @'localhost' IDENTIFIED BY 'Admin123';
-- Akun pengujian PEMILIK
CREATE USER 'test_pemilik' @'localhost' IDENTIFIED BY 'Pemilik123';
-- Akun pengujian PENYEWA
CREATE USER 'test_penyewa' @'localhost' IDENTIFIED BY 'Penyewa123';
-- Akun login
CREATE USER 'auth_account' @'localhost' IDENTIFIED BY 'Auth123';
CREATE USER IF NOT EXISTS 'backup_account' @'%' IDENTIFIED BY 'PasswordBackup123!';
GRANT SELECT (
		id_pengguna,
		nama,
		surel,
		kata_sandi,
		peran,
		no_telepon,
		alamat
	) ON renthouse_db.pengguna TO 'auth_account' @'localhost';
-- Hubungkan akun dengan role
GRANT 'admin' TO 'test_admin' @'localhost';
GRANT 'pemilik' TO 'test_pemilik' @'localhost';
GRANT 'penyewa' TO 'test_penyewa' @'localhost';
-- default
SET DEFAULT ROLE 'admin' TO 'test_admin' @'localhost';
SET DEFAULT ROLE 'pemilik' TO 'test_pemilik' @'localhost';
SET DEFAULT ROLE 'penyewa' TO 'test_penyewa' @'localhost';
GRANT SELECT,
	SHOW VIEW,
	TRIGGER,
	EVENT ON renthouse_db.* TO 'backup_account' @'%';
GRANT RELOAD,
	REPLICATION CLIENT,
	REPLICATION SLAVE,
	SHOW_ROUTINE ON *.* TO 'backup_account' @'%';
GRANT SELECT,
	INSERT,
	UPDATE,
	DELETE,
	CREATE,
	ALTER,
	DROP,
	INDEX,
	REFERENCES,
	CREATE VIEW,
	SHOW VIEW,
	TRIGGER,
	CREATE ROUTINE,
	ALTER ROUTINE,
	EXECUTE,
	EVENT ON renthouse_db.* TO 'backup_account' @'%';
GRANT CREATE,
	DROP ON *.* TO 'backup_account' @'%';
GRANT ALL PRIVILEGES ON renthouse_pulih.* TO 'backup_account' @'%';
GRANT ALL PRIVILEGES ON renthouse_db.* TO 'backup_account' @'%';
FLUSH PRIVILEGES;
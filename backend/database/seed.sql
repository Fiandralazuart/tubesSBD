USE renthouse_db;
-- DATA PENGGUNA
INSERT INTO pengguna (
		nama,
		surel,
		kata_sandi,
		no_telepon,
		alamat,
		peran
	)
VALUES (
		'Administrator',
		'admin@renthouse.com',
		'$2b$10$GANTI_DENGAN_HASH_BCRYPT_VALID',
		'081234567890',
		'Surabaya',
		'ADMIN'
	),
	(
		'Pemilik Rumah',
		'owner@renthouse.com',
		'$2b$10$GANTI_DENGAN_HASH_BCRYPT_VALID',
		'081234567891',
		'Surabaya',
		'PEMILIK'
	),
	(
		'Penyewa Rumah',
		'tenant@renthouse.com',
		'$2b$10$GANTI_DENGAN_HASH_BCRYPT_VALID',
		'081234567892',
		'Sidoarjo',
		'PENYEWA'
	);
-- DATA RUMAH
INSERT INTO rumah (
		id_pengguna,
		nama_properti,
		kota,
		alamat,
		harga_per_malam,
		tipe,
		status_publikasi
	)
VALUES (
		2,
		'Rumah Minimalis Surabaya',
		'Surabaya',
		'Jl. Ahmad Yani No. 10',
		350000,
		'RUMAH',
		TRUE
	),
	(
		2,
		'Villa Keluarga',
		'Malang',
		'Jl. Raya Batu No. 20',
		750000,
		'VILA',
		TRUE
	),
	(
		2,
		'Apartemen Modern',
		'Surabaya',
		'Jl. Pemuda No. 15',
		500000,
		'APARTEMEN',
		TRUE
	);



	
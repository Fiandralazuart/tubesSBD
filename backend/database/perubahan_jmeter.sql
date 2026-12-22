ALTER TABLE renthouse_db.sewa
  MODIFY id_sewa BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  MODIFY jumlah_pengembalian DECIMAL(15,2) NOT NULL DEFAULT 0,
  MODIFY dibuat_pada DATETIME DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE renthouse_db.log_aktivitas
  MODIFY id_log BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  MODIFY dibuat_pada DATETIME DEFAULT CURRENT_TIMESTAMP;

-- Index dari schema.sql
ALTER TABLE renthouse_db.rumah
  ADD INDEX idx_rumah_kota (kota),
  ADD INDEX idx_rumah_publikasi (status_publikasi);

ALTER TABLE renthouse_db.sewa
  ADD INDEX idx_sewa_status (status_sewa),
  ADD INDEX idx_sewa_tanggal (tanggal_mulai, tanggal_selesai);

ALTER TABLE renthouse_db.log_aktivitas
  ADD INDEX idx_log_dibuat (dibuat_pada);

-- Index optimasi Laporan Top Rumah
ALTER TABLE renthouse_db.sewa
  ADD INDEX idx_sewa_laporan_rumah (id_rumah, status_sewa, total_harga);

-- Izin tambahan
GRANT SELECT (id_pengguna, nama) ON renthouse_db.pengguna TO 'pemilik', 'penyewa';
GRANT INSERT ON renthouse_db.log_aktivitas TO 'admin', 'pemilik', 'penyewa';
GRANT LOCK TABLES ON renthouse_db.* TO 'penyewa';
FLUSH PRIVILEGES;

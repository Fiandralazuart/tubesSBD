import { RowDataPacket } from "mysql2";
import { Pool } from "mysql2/promise";

export default {
	async pendapatanBulanan(db: Pool) {
		const [rows] = await db.execute<RowDataPacket[]>(
			`SELECT
         DATE_FORMAT(dibuat_pada, '%Y-%m') AS bulan,
         COUNT(*) AS jumlah_sewa,
         SUM(total_harga) AS total_pendapatan
       FROM sewa
       WHERE status_sewa != 'DIBATALKAN'
       GROUP BY DATE_FORMAT(dibuat_pada, '%Y-%m')
       ORDER BY bulan DESC
       LIMIT 24`,
		);

		return rows;
	},

	async topRumah(db: Pool) {
		const [rows] = await db.execute<RowDataPacket[]>(
			`SELECT r.id_rumah, r.nama_properti, r.kota,
         t.jumlah_sewa, t.total_pendapatan
       FROM (
         SELECT id_rumah,
           COUNT(*) AS jumlah_sewa,
           SUM(total_harga) AS total_pendapatan
         FROM sewa
         WHERE status_sewa != 'DIBATALKAN'
         GROUP BY id_rumah
         ORDER BY jumlah_sewa DESC
         LIMIT 10
       ) t
       JOIN rumah r ON r.id_rumah = t.id_rumah
       ORDER BY t.jumlah_sewa DESC`,
		);

		return rows;
	},
};

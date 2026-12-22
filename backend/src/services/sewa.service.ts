import { RowDataPacket, ResultSetHeader } from "mysql2";
import { IUserToken } from "../utils/interface";
import {
	CreateSewaInput,
	UpdateSewaInput,
} from "../validations/sewa.validation";
import activityLogService from "./activityLog.service";
import { Pool } from "mysql2/promise";

interface Rumah extends RowDataPacket {
	id_rumah: string;
	id_pengguna: string;
	harga_per_malam: string;
	status_publikasi: boolean;
}

interface Sewa extends RowDataPacket {
	id_sewa: string;
	id_pengguna: string;
	id_rumah: string;
	status_sewa: string;
	tanggal_mulai: Date;
	tanggal_selesai: Date;
	alasan_pembatalan: string | null;
}

export default {
	async getAll(
		user: IUserToken,
		params: {
			search: string;
			page: number;
			limit: number;
		},
		db: Pool
	) {
		const { search, page, limit } = params;
		const offset = (page - 1) * limit;

		const conditions: string[] = [];
		const values: (string | number)[] = [];

		if (user.peran === "PEMILIK") {
			conditions.push("r.id_pengguna = ?");
			values.push(user.id_pengguna);
		}

		if (user.peran === "PENYEWA") {
			conditions.push("s.id_pengguna = ?");
			values.push(user.id_pengguna);
		}

		if (search) {
			conditions.push(`
        (
          r.nama_properti LIKE ?
          OR r.kota LIKE ?
          OR p.nama LIKE ?
          OR s.status_sewa LIKE ?
        )
      `);

			const searchValue = `%${search}%`;
			values.push(searchValue, searchValue, searchValue, searchValue);
		}

		const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

		const [rows] = await db.execute<RowDataPacket[]>(
			`SELECT
         s.id_sewa,
         s.id_pengguna,
         s.id_rumah,
         p.nama AS nama_penyewa,
         r.nama_properti,
         r.kota,
         s.tanggal_mulai,
         s.tanggal_selesai,
         s.jumlah_malam,
         s.total_harga,
         s.status_sewa,
         s.status_pengembalian,
         s.jumlah_pengembalian,
         s.alasan_pembatalan,
         s.dibuat_pada
       FROM sewa s
       JOIN rumah r ON s.id_rumah = r.id_rumah
       JOIN pengguna p ON s.id_pengguna = p.id_pengguna
       ${where}
       ORDER BY s.dibuat_pada DESC
       LIMIT ? OFFSET ?`,
			[...values, limit, offset],
		);

		const [countRows] = await db.execute<RowDataPacket[]>(
			`SELECT COUNT(*) AS totalData
       FROM sewa s
       JOIN rumah r ON s.id_rumah = r.id_rumah
       JOIN pengguna p ON s.id_pengguna = p.id_pengguna
       ${where}`,
			values,
		);

		return {
			data: rows,
			totalData: Number(countRows[0]?.totalData ?? 0),
		};
	},

	async getById(id: string, user: IUserToken, db: Pool) {
		let query = `
      SELECT
        s.*,
        p.nama AS nama_penyewa,
        r.nama_properti,
        r.kota,
        r.id_pengguna AS id_pemilik
      FROM sewa s
      JOIN rumah r ON s.id_rumah = r.id_rumah
      JOIN pengguna p ON s.id_pengguna = p.id_pengguna
      WHERE s.id_sewa = ?
    `;

		const values: string[] = [id];

		if (user.peran === "PEMILIK") {
			query += " AND r.id_pengguna = ?";
			values.push(user.id_pengguna);
		}

		if (user.peran === "PENYEWA") {
			query += " AND s.id_pengguna = ?";
			values.push(user.id_pengguna);
		}

		const [rows] = await db.execute<RowDataPacket[]>(query, values);

		return rows[0] ?? null;
	},

	async create(data: CreateSewaInput, user: IUserToken, db: Pool) {
		if (user.peran !== "PENYEWA") {
			throw new Error("Hanya penyewa yang dapat membuat transaksi sewa");
		}

		const connection = await db.getConnection();

		try {
			await connection.beginTransaction();

			const [rumahRows] = await connection.execute<Rumah[]>(
				`SELECT
           id_rumah,
           id_pengguna,
           harga_per_malam,
           status_publikasi
         FROM rumah
         WHERE id_rumah = ?
         FOR UPDATE`,
				[data.id_rumah],
			);

			const rumah = rumahRows[0];

			if (!rumah || !rumah.status_publikasi) {
				throw new Error("Rumah tidak ditemukan atau belum dipublikasikan");
			}

			if (String(rumah.id_pengguna) === user.id_pengguna) {
				throw new Error("Pemilik tidak dapat menyewa rumah miliknya sendiri");
			}

			const tanggalMulai = new Date(data.tanggal_mulai);
			const tanggalSelesai = new Date(data.tanggal_selesai);

			const jumlahMalam = Math.ceil(
				(tanggalSelesai.getTime() - tanggalMulai.getTime()) /
					(1000 * 60 * 60 * 24),
			);

			if (jumlahMalam <= 0) {
				throw new Error("Rentang tanggal sewa tidak valid");
			}

			const [bookingRows] = await connection.execute<Sewa[]>(
				`SELECT id_sewa
         FROM sewa
         WHERE id_rumah = ?
         AND status_sewa IN (
           'MENUNGGU',
           'DISETUJUI',
           'BERLANGSUNG'
         )
         AND tanggal_mulai < ?
         AND tanggal_selesai > ?
         FOR UPDATE`,
				[data.id_rumah, tanggalSelesai, tanggalMulai],
			);

			if (bookingRows.length > 0) {
				throw new Error("Rumah sudah memiliki transaksi pada tanggal tersebut");
			}

			const totalHarga = Number(rumah.harga_per_malam) * jumlahMalam;

			const [result] = await connection.execute<ResultSetHeader>(
				`INSERT INTO sewa (
           id_pengguna,
           id_rumah,
           tanggal_mulai,
           tanggal_selesai,
           jumlah_malam,
           total_harga,
           status_sewa,
           status_pengembalian
         )
         VALUES (?, ?, ?, ?, ?, ?, 'MENUNGGU', 'TIDAK_ADA')`,
				[
					user.id_pengguna,
					data.id_rumah,
					tanggalMulai,
					tanggalSelesai,
					jumlahMalam,
					totalHarga,
				],
			);

			await activityLogService.create(
				{
					id_pengguna: user.id_pengguna,
					aktivitas: "Mengajukan penyewaan rumah",
					tabel_terkait: "sewa",
					id_data: String(result.insertId),
				},
				connection,
			);

			await connection.commit();

			return {
				id_sewa: String(result.insertId),
				id_pengguna: user.id_pengguna,
				id_rumah: data.id_rumah,
				tanggal_mulai: tanggalMulai,
				tanggal_selesai: tanggalSelesai,
				jumlah_malam: jumlahMalam,
				total_harga: totalHarga,
				status_sewa: "MENUNGGU",
				status_pengembalian: "TIDAK_ADA",
			};
		} catch (error) {
			await connection.rollback();
			throw error;
		} finally {
			connection.release();
		}
	},

	async update(id: string, data: UpdateSewaInput, user: IUserToken, db: Pool) {
		const connection = await db.getConnection();

		try {
			await connection.beginTransaction();

			let query = `
        SELECT
          s.id_sewa,
          s.id_pengguna,
          s.id_rumah,
          s.status_sewa,
          s.alasan_pembatalan
        FROM sewa s
        JOIN rumah r ON s.id_rumah = r.id_rumah
        WHERE s.id_sewa = ?
      `;

			const values: string[] = [id];

			if (user.peran === "PEMILIK") {
				query += " AND r.id_pengguna = ?";
				values.push(user.id_pengguna);
			}

			if (user.peran === "PENYEWA") {
				query += " AND s.id_pengguna = ?";
				values.push(user.id_pengguna);
			}

			query += " FOR UPDATE";

			const [rows] = await connection.execute<Sewa[]>(query, values);
			const sewa = rows[0];

			if (!sewa) {
				await connection.rollback();
				return null;
			}

			const statusSekarang = sewa.status_sewa;
			const statusBaru = data.status_sewa;

			if (statusBaru === "DIBATALKAN") {
				if (user.peran === "PENYEWA" && statusSekarang !== "MENUNGGU") {
					throw new Error(
						"Penyewa hanya dapat membatalkan transaksi yang masih menunggu",
					);
				}

				if (user.peran === "PEMILIK" && statusSekarang !== "MENUNGGU") {
					throw new Error(
						"Pemilik hanya dapat menolak transaksi yang masih menunggu",
					);
				}

				if (!data.alasan_pembatalan) {
					throw new Error("Alasan pembatalan wajib diisi");
				}
			} else {
				if (user.peran === "PENYEWA") {
					throw new Error(
						"Penyewa tidak memiliki akses untuk mengubah status transaksi",
					);
				}

				if (
					user.peran === "PEMILIK" &&
					!(
						(statusSekarang === "MENUNGGU" && statusBaru === "DISETUJUI") ||
						(statusSekarang === "DISETUJUI" && statusBaru === "BERLANGSUNG") ||
						(statusSekarang === "BERLANGSUNG" && statusBaru === "SELESAI")
					)
				) {
					throw new Error("Perubahan status transaksi tidak diizinkan");
				}
			}

			const alasanPembatalan =
				statusBaru === "DIBATALKAN"
					? (data.alasan_pembatalan ?? null)
					: sewa.alasan_pembatalan;

			await connection.execute(
				`UPDATE sewa
         SET status_sewa = ?,
             alasan_pembatalan = ?
         WHERE id_sewa = ?`,
				[statusBaru, alasanPembatalan, id],
			);

			const aktivitas =
				statusBaru === "DISETUJUI"
					? "Menyetujui penyewaan rumah"
					: statusBaru === "BERLANGSUNG"
						? "Memulai penyewaan rumah"
						: statusBaru === "SELESAI"
							? "Menyelesaikan penyewaan rumah"
							: "Membatalkan penyewaan rumah";

			await activityLogService.create(
				{
					id_pengguna: user.id_pengguna,
					aktivitas,
					tabel_terkait: "sewa",
					id_data: id,
				},
				connection,
			);

			await connection.commit();

			return this.getById(id, user, db);
		} catch (error) {
			await connection.rollback();
			throw error;
		} finally {
			connection.release();
		}
	},

	async delete(id: string, user: IUserToken, db: Pool) {
		const connection = await db.getConnection();

		try {
			await connection.beginTransaction();

			const [rows] = await connection.execute<RowDataPacket[]>(
				`SELECT id_sewa
         FROM sewa
         WHERE id_sewa = ?
         FOR UPDATE`,
				[id],
			);

			if (rows.length === 0) {
				await connection.rollback();
				return false;
			}

			await connection.execute(
				`DELETE FROM sewa
         WHERE id_sewa = ?`,
				[id],
			);

			await activityLogService.create(
				{
					id_pengguna: user.id_pengguna,
					aktivitas: "Menghapus transaksi penyewaan",
					tabel_terkait: "sewa",
					id_data: id,
				},
				connection,
			);

			await connection.commit();

			return true;
		} catch (error) {
			await connection.rollback();
			throw error;
		} finally {
			connection.release();
		}
	},
};

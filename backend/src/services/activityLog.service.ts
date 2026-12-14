import { ResultSetHeader, RowDataPacket } from "mysql2";
import { Pool, PoolConnection } from "mysql2/promise";
import pool from "../config/database";
import { CreateActivityLogInput } from "../validations/activityLog.validation";

type DatabaseExecutor = {
	execute: Pool["execute"];
};

export default {
	async create(
		data: CreateActivityLogInput,
		executor: DatabaseExecutor = pool,
	) {
		const [result] = await executor.execute<ResultSetHeader>(
			`INSERT INTO log_aktivitas
       (id_pengguna, aktivitas, tabel_terkait, id_data)
       VALUES (?, ?, ?, ?)`,
			[
				data.id_pengguna,
				data.aktivitas,
				data.tabel_terkait,
				data.id_data ?? null,
			],
		);

		return {
			id_log: String(result.insertId),
			...data,
		};
	},

	async getAll(params: { search: string; page: number; limit: number }) {
		const { search, page, limit } = params;
		const offset = (page - 1) * limit;

		const where = search
			? `WHERE a.aktivitas LIKE ?
         OR a.tabel_terkait LIKE ?
         OR p.nama LIKE ?`
			: "";

		const searchValue = `%${search}%`;
		const values = search ? [searchValue, searchValue, searchValue] : [];

		const [rows] = await pool.execute<RowDataPacket[]>(
			`SELECT
         a.id_log,
         a.id_pengguna,
         p.nama AS nama_pengguna,
         a.aktivitas,
         a.tabel_terkait,
         a.id_data,
         a.dibuat_pada
       FROM log_aktivitas a
       LEFT JOIN pengguna p
         ON a.id_pengguna = p.id_pengguna
       ${where}
       ORDER BY a.dibuat_pada DESC
       LIMIT ? OFFSET ?`,
			[...values, limit, offset],
		);

		const [countRows] = await pool.execute<RowDataPacket[]>(
			`SELECT COUNT(*) AS totalData
       FROM log_aktivitas a
       LEFT JOIN pengguna p
         ON a.id_pengguna = p.id_pengguna
       ${where}`,
			values,
		);

		return {
			data: rows,
			totalData: Number(countRows[0]?.totalData ?? 0),
		};
	},

	async getById(id: string) {
		const [rows] = await pool.execute<RowDataPacket[]>(
			`SELECT
         a.id_log,
         a.id_pengguna,
         p.nama AS nama_pengguna,
         a.aktivitas,
         a.tabel_terkait,
         a.id_data,
         a.dibuat_pada
       FROM log_aktivitas a
       LEFT JOIN pengguna p
         ON a.id_pengguna = p.id_pengguna
       WHERE a.id_log = ?
       LIMIT 1`,
			[id],
		);

		return rows[0] ?? null;
	},
};

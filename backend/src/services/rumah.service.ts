import { RowDataPacket, ResultSetHeader } from "mysql2";
import {
	CreateRumahInput,
	UpdateRumahInput,
} from "../validations/rumah.validation";
import { IUserToken } from "../utils/interface";
import activityLogService from "./activityLog.service";
import { Pool } from "mysql2/promise";

interface Rumah extends RowDataPacket {
	id_rumah: string;
	id_pengguna: string;
	nama_properti: string;
	kota: string;
	alamat: string;
	harga_per_malam: string;
	tipe: "RUMAH" | "VILA" | "APARTEMEN" | "PAVILIUN";
	status_publikasi: boolean;
	dibuat_pada: Date;
}

export default {
	async getAll(
		user: IUserToken,
		params: {
			search: string;
			page: number;
			limit: number;
		},
		db: Pool,
	) {
		const { search, page, limit } = params;
		const offset = (page - 1) * limit;

		const conditions: string[] = [];
		const values: (string | number)[] = [];

		if (user.peran === "PEMILIK") {
			conditions.push("id_pengguna = ?");
			values.push(user.id_pengguna);
		}

		if (user.peran === "PENYEWA") {
			conditions.push("status_publikasi = TRUE");
		}

		if (search) {
			conditions.push(
				`(nama_properti LIKE ? OR kota LIKE ? OR alamat LIKE ? OR tipe LIKE ?)`,
			);

			const searchValue = `%${search}%`;
			values.push(searchValue, searchValue, searchValue, searchValue);
		}

		const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

		const [rows] = await db.execute<Rumah[]>(
			`SELECT *
       FROM rumah
       ${where}
       ORDER BY dibuat_pada DESC
       LIMIT ? OFFSET ?`,
			[...values, limit, offset],
		);

		const [countRows] = await db.execute<RowDataPacket[]>(
			`SELECT COUNT(*) AS totalData
       FROM rumah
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
      SELECT *
      FROM rumah
      WHERE id_rumah = ?
    `;

		const values: string[] = [id];

		if (user.peran === "PEMILIK") {
			query += " AND id_pengguna = ?";
			values.push(user.id_pengguna);
		} else if (user.peran === "PENYEWA") {
			query += " AND status_publikasi = TRUE";
		}

		const [rows] = await db.execute<Rumah[]>(query, values);

		return rows[0] ?? null;
	},

	async create(data: CreateRumahInput, user: IUserToken, db: Pool) {
		const idPengguna =
			user.peran === "ADMIN" ? data.id_pengguna : user.id_pengguna;

		if (!idPengguna) {
			throw new Error("ID pemilik rumah wajib diisi");
		}

		const connection = await db.getConnection();

		try {
			await connection.beginTransaction();

			if (user.peran === "ADMIN") {
				const [ownerRows] = await connection.execute<RowDataPacket[]>(
					`SELECT id_pengguna
           FROM pengguna
           WHERE id_pengguna = ?
           AND peran = 'PEMILIK'
           FOR UPDATE`,
					[idPengguna],
				);

				if (ownerRows.length === 0) {
					throw new Error("Pengguna yang dipilih bukan pemilik");
				}
			}

			const [result] = await connection.execute<ResultSetHeader>(
				`INSERT INTO rumah (
          id_pengguna,
          nama_properti,
          kota,
          alamat,
          harga_per_malam,
          tipe,
          status_publikasi
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
				[
					idPengguna,
					data.nama_properti,
					data.kota,
					data.alamat,
					data.harga_per_malam,
					data.tipe,
					data.status_publikasi ?? false,
				],
			);

			await activityLogService.create(
				{
					id_pengguna: user.id_pengguna,
					aktivitas: "Menambahkan rumah baru",
					tabel_terkait: "rumah",
					id_data: String(result.insertId),
				},
				connection,
			);

			await connection.commit();

			return this.getById(
				String(result.insertId),
				{
					id_pengguna: idPengguna,
					peran: "ADMIN",
				},
				db,
			);
		} catch (error) {
			await connection.rollback();
			throw error;
		} finally {
			connection.release();
		}
	},

	async update(id: string, data: UpdateRumahInput, user: IUserToken, db: Pool) {
		const connection = await db.getConnection();

		try {
			await connection.beginTransaction();

			let selectQuery = `
        SELECT id_rumah, id_pengguna
        FROM rumah
        WHERE id_rumah = ?
      `;

			const selectValues: string[] = [id];

			if (user.peran === "PEMILIK") {
				selectQuery += " AND id_pengguna = ?";
				selectValues.push(user.id_pengguna);
			}

			selectQuery += " FOR UPDATE";

			const [rows] = await connection.execute<Rumah[]>(
				selectQuery,
				selectValues,
			);

			if (rows.length === 0) {
				await connection.rollback();
				return null;
			}

			const rumah = rows[0];

			if (!rumah) {
				await connection.rollback();
				return null;
			}

			const fields = Object.keys(data) as (keyof UpdateRumahInput)[];

			if (fields.length === 0) {
				throw new Error("Tidak ada data yang diperbarui");
			}

			const values = fields.map((field) => data[field]) as (
				| string
				| number
				| boolean
			)[];

			const setQuery = fields.map((field) => `${field} = ?`).join(", ");

			const [result] = await connection.execute<ResultSetHeader>(
				`UPDATE rumah
         SET ${setQuery}
         WHERE id_rumah = ?`,
				[...values, id],
			);

			if (result.affectedRows > 0) {
				await activityLogService.create(
					{
						id_pengguna: user.id_pengguna,
						aktivitas: "Memperbarui data rumah",
						tabel_terkait: "rumah",
						id_data: id,
					},
					connection,
				);
			}

			await connection.commit();

			return this.getById(
				id,
				{
					id_pengguna: rumah.id_pengguna,
					peran: "ADMIN",
				},
				db,
			);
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

			let query = `
        SELECT id_rumah
        FROM rumah
        WHERE id_rumah = ?
      `;

			const values: string[] = [id];

			if (user.peran === "PEMILIK") {
				query += " AND id_pengguna = ?";
				values.push(user.id_pengguna);
			}

			query += " FOR UPDATE";

			const [rows] = await connection.execute<Rumah[]>(query, values);

			if (rows.length === 0) {
				await connection.rollback();
				return false;
			}

			await connection.execute(
				`DELETE FROM rumah
         WHERE id_rumah = ?`,
				[id],
			);

			await activityLogService.create(
				{
					id_pengguna: user.id_pengguna,
					aktivitas: "Menghapus rumah",
					tabel_terkait: "rumah",
					id_data: id,
				},
				connection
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

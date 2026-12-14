import { RowDataPacket, ResultSetHeader } from "mysql2";
import pool from "../config/database";
import {
	CreateRumahInput,
	UpdateRumahInput,
} from "../validations/rumah.validation";
import { IUserToken } from "../utils/interface";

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

		const [rows] = await pool.execute<Rumah[]>(
			`SELECT *
         FROM rumah
         ${where}
         LIMIT ? OFFSET ?`,
			[...values, limit, offset],
		);

		const [countRows] = await pool.execute<RowDataPacket[]>(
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

	async getById(id: string, user: IUserToken) {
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

		const [rows] = await pool.execute<Rumah[]>(query, values);

		return rows[0] || null;
	},

	async create(data: CreateRumahInput, user: IUserToken) {
		const idPengguna =
			user.peran === "ADMIN" ? data.id_pengguna : user.id_pengguna;

		if (!idPengguna) {
			throw new Error("ID pemilik rumah wajib diisi");
		}

		const [result] = await pool.execute<ResultSetHeader>(
			`INSERT INTO rumah
            (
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

		return this.getById(String(result.insertId), {
			id_pengguna: idPengguna,
			peran: "ADMIN",
		});
	},

	async update(id: string, data: UpdateRumahInput, user: IUserToken) {
		const fields = Object.keys(data) as (keyof UpdateRumahInput)[];

		const values = fields.map((field) => data[field]) as (
			| string
			| number
			| boolean
		)[];
		const setQuery = fields.map((field) => `${field} = ?`).join(", ");

		let query = `
            UPDATE rumah
            SET ${setQuery}
            WHERE id_rumah = ?
        `;

		values.push(id);

		if (user.peran === "PEMILIK") {
			query += " AND id_pengguna = ?";
			values.push(user.id_pengguna);
		}

		const [result] = await pool.execute<ResultSetHeader>(query, values);

		if (result.affectedRows === 0) {
			return null;
		}

		return this.getById(id, {
			id_pengguna: user.id_pengguna,
			peran: "ADMIN",
		});
	},

	async delete(id: string, user: IUserToken) {
		let query = `
            DELETE FROM rumah
            WHERE id_rumah = ?
        `;

		const values: string[] = [id];

		if (user.peran === "PEMILIK") {
			query += " AND id_pengguna = ?";
			values.push(user.id_pengguna);
		}

		const [result] = await pool.execute<ResultSetHeader>(query, values);

		return result.affectedRows > 0;
	},
};

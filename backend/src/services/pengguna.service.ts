import pool from "../config/database";
import { ExecuteValues, ResultSetHeader, RowDataPacket } from "mysql2";

export interface Pengguna {
	id_pengguna: string;
	nama: string;
	surel: string;
	no_telepon: string;
	alamat: string | null;
	peran: "ADMIN" | "PEMILIK" | "PENYEWA";
	dibuat_pada: Date;
}

interface PenggunaInput {
	nama: string;
	surel: string;
	kata_sandi: string;
	no_telepon: string;
	alamat?: string | null;
	peran: "ADMIN" | "PEMILIK" | "PENYEWA";
}

const roleValid = ["ADMIN", "PEMILIK", "PENYEWA"];

class PenggunaService {
	async getAll(params: { search: string; page: number; limit: number }) {
		const { search, page, limit } = params;
		const offset = (page - 1) * limit;

		const where = search
			? `WHERE nama LIKE ?
           OR surel LIKE ?
           OR no_telepon LIKE ?
           OR peran LIKE ?`
			: "";

		const searchValue = `%${search}%`;

		const values = search
			? [searchValue, searchValue, searchValue, searchValue]
			: [];

		const [rows] = await pool.execute<RowDataPacket[]>(
			`SELECT
            id_pengguna,
            nama,
            surel,
            no_telepon,
            alamat,
            peran,
            dibuat_pada
         FROM pengguna
         ${where}
         LIMIT ? OFFSET ?`,
			[...values, limit, offset],
		);

		const [countRows] = await pool.execute<RowDataPacket[]>(
			`SELECT COUNT(*) AS totalData
         FROM pengguna
         ${where}`,
			values,
		);

		return {
			data: rows,
			totalData: Number(countRows[0]?.totalData ?? 0),
		};
	}

	async getById(id: string): Promise<Pengguna | null> {
		const [rows] = await pool.execute<RowDataPacket[]>(
			`SELECT
                id_pengguna,
                nama,
                surel,
                no_telepon,
                alamat,
                peran,
                dibuat_pada
             FROM pengguna
             WHERE id_pengguna = ?`,
			[id],
		);

		return (rows[0] as Pengguna) || null;
	}

	async create(data: PenggunaInput): Promise<string> {
		this.validateInput(data);

		const [result] = await pool.execute<ResultSetHeader>(
			`INSERT INTO pengguna (
                nama,
                surel,
                kata_sandi,
                no_telepon,
                alamat,
                peran
            ) VALUES (?, ?, ?, ?, ?, ?)`,
			[
				data.nama,
				data.surel,
				data.kata_sandi,
				data.no_telepon,
				data.alamat ?? null,
				data.peran,
			],
		);

		return String(result.insertId);
	}

	async update(id: string, data: Partial<PenggunaInput>): Promise<boolean> {
		const allowedFields = [
			"nama",
			"surel",
			"kata_sandi",
			"no_telepon",
			"alamat",
			"peran",
		] as const;

		const fields: string[] = [];
		const values: ExecuteValues[] = [];

		for (const field of allowedFields) {
			const value = data[field];

			if (value !== undefined) {
				fields.push(`${field} = ?`);
				values.push(value);
			}
		}

		if (fields.length === 0) {
			throw new Error("Tidak ada data yang diperbarui");
		}

		if (data.peran && !roleValid.includes(data.peran)) {
			throw new Error("Peran tidak valid");
		}

		if (data.surel && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.surel)) {
			throw new Error("Format email tidak valid");
		}

		values.push(id);

		const [result] = await pool.execute<ResultSetHeader>(
			`UPDATE pengguna
         SET ${fields.join(", ")}
         WHERE id_pengguna = ?`,
			values,
		);

		return result.affectedRows > 0;
	}

	async delete(id: string): Promise<boolean> {
		const [result] = await pool.execute<ResultSetHeader>(
			`DELETE FROM pengguna
             WHERE id_pengguna = ?`,
			[id],
		);

		return result.affectedRows > 0;
	}

	private validateInput(data: PenggunaInput): void {
		if (
			!data.nama ||
			!data.surel ||
			!data.kata_sandi ||
			!data.no_telepon ||
			!data.peran
		) {
			throw new Error("Semua field wajib harus diisi");
		}

		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.surel)) {
			throw new Error("Format email tidak valid");
		}

		if (!roleValid.includes(data.peran)) {
			throw new Error("Peran tidak valid");
		}
	}
}

export default new PenggunaService();

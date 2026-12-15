import { RowDataPacket } from "mysql2";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { authPool } from "../config/database";
import { JWT_SECRET } from "../utils/env";

interface LoginInput {
	surel: string;
	kata_sandi: string;
}

interface PenggunaLogin extends RowDataPacket {
	id_pengguna: string | number;
	nama: string;
	surel: string;
	kata_sandi: string;
	peran: "ADMIN" | "PEMILIK" | "PENYEWA";
}

export default {
	async login(data: LoginInput) {
		const { surel, kata_sandi } = data;

		const [rows] = await authPool.execute<PenggunaLogin[]>(
			`SELECT id_pengguna, nama, surel, kata_sandi, peran
             FROM pengguna
             WHERE surel = ?
             LIMIT 1`,
			[surel],
		);

		const pengguna = rows[0];

		if (!pengguna) {
			return null;
		}

		const passwordValid = await bcrypt.compare(kata_sandi, pengguna.kata_sandi);

		if (!passwordValid) {
			return null;
		}

		const token = jwt.sign(
			{
				id_pengguna: String(pengguna.id_pengguna),
				peran: pengguna.peran,
			},
			JWT_SECRET,
			{
				expiresIn: (process.env.JWT_EXPIRES_IN ||
					"1d") as jwt.SignOptions["expiresIn"],
			},
		);

		return {
			token,
			user: {
				id_pengguna: String(pengguna.id_pengguna),
				nama: pengguna.nama,
				surel: pengguna.surel,
				peran: pengguna.peran,
			},
		};
	},
};

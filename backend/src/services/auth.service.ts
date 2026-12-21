import { RowDataPacket } from "mysql2";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { adminPool, authPool } from "../config/database";
import { JWT_SECRET } from "../utils/env";
import penggunaService from "./pengguna.service";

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

interface AboutMeInput {
	id_pengguna: string | number;
}

interface PenggunaAboutMe extends RowDataPacket {
	id_pengguna: string | number;
	nama: string;
	surel: string;
	no_telepon: string | null;
	alamat: string | null;
	peran: "ADMIN" | "PEMILIK" | "PENYEWA";
}

export default {
	async register(data: {
		nama: string;
		surel: string;
		kata_sandi: string;
		no_telepon: string;
		peran: "PEMILIK" | "PENYEWA";
	}) {
		const hashedPassword = await bcrypt.hash(data.kata_sandi, 10);

		const id = await penggunaService.create(
			{
				...data,
				kata_sandi: hashedPassword,
			},
			adminPool,
		);

		return {
			id_pengguna: id,
			nama: data.nama,
			surel: data.surel,
			peran: data.peran,
		};
	},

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
	async aboutMe(data: AboutMeInput) {
		const { id_pengguna } = data;

		const [rows] = await authPool.execute<PenggunaAboutMe[]>(
			`SELECT
            id_pengguna,
            nama,
            surel,
            no_telepon,
            alamat,
            peran
         FROM pengguna
         WHERE id_pengguna = ?
         LIMIT 1`,
			[id_pengguna],
		);

		const pengguna = rows[0];

		if (!pengguna) {
			return null;
		}

		return {
			id_pengguna: String(pengguna.id_pengguna),
			nama: pengguna.nama,
			surel: pengguna.surel,
			no_telepon: pengguna.no_telepon,
			alamat: pengguna.alamat,
			peran: pengguna.peran,
		};
	},
};

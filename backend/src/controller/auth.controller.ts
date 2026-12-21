import { Request, Response } from "express";
import authService from "../services/auth.service";
import response from "../utils/response";
import { IReqUser } from "../utils/interface";

export default {
	async register(req: Request, res: Response) {
		try {
			const result = await authService.register(req.body);

			return response.created(res, result, "Akun berhasil dibuat");
		} catch (error) {
			return response.error(res, error, "Registrasi gagal");
		}
	},

	async login(req: Request, res: Response) {
		try {
			const result = await authService.login(req.body);

			if (!result) {
				return response.unauthorized(res, "Email atau kata sandi salah");
			}

			return response.success(res, result, "Login berhasil");
		} catch (error) {
			return response.error(res, error, "Login gagal");
		}
	},

	async aboutMe(req: IReqUser, res: Response) {
		try {
			if (!req.user) {
				return response.unauthorized(res, "Unauthorized");
			}

			const result = await authService.aboutMe({
				id_pengguna: req.user.id_pengguna,
			});

			if (!result) {
				return response.notFound(res, "Akun tidak ditemukan");
			}

			return response.success(
				res,
				result,
				"Berhasil mendapatkan informasi akun",
			);
		} catch (error) {
			return response.error(res, error, "Gagal mendapatkan informasi akun");
		}
	},
};

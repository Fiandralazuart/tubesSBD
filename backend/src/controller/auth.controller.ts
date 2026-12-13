import { Request, Response } from "express";
import authService from "../services/auth.service";
import response from "../utils/response";

export default {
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
};

import { Request, Response } from "express";
import rumahService from "../services/rumah.service";
import response from "../utils/response";
import { IReqUser } from "../utils/interface";

export default {
	async getAllRumah(req: Request, res: Response) {
		try {
			const user = (req as IReqUser).user!;
			const rumah = await rumahService.getAll(user);

			return response.success(
				res,
				rumah,
				"Berhasil mengambil seluruh data rumah",
			);
		} catch (error) {
			return response.error(res, error, "Gagal mengambil data rumah");
		}
	},

	async getRumahById(req: Request, res: Response) {
		try {
			const id = req.params.id;

			if (typeof id !== "string") {
				return response.error(res, new Error("ID rumah tidak valid"));
			}

			const user = (req as IReqUser).user!;
			const rumah = await rumahService.getById(id, user);

			if (!rumah) {
				return response.notFound(res, "Rumah tidak ditemukan");
			}

			return response.success(res, rumah, "Berhasil mengambil data rumah");
		} catch (error) {
			return response.error(res, error, "Gagal mengambil data rumah");
		}
	},

	async createRumah(req: Request, res: Response) {
		try {
			const user = (req as IReqUser).user!;
			const rumah = await rumahService.create(req.body, user);

			return response.created(res, rumah, "Rumah berhasil dibuat");
		} catch (error) {
			return response.error(res, error, "Gagal membuat rumah");
		}
	},

	async updateRumah(req: Request, res: Response) {
		try {
			const id = req.params.id;

			if (typeof id !== "string") {
				return response.error(res, new Error("ID rumah tidak valid"));
			}

			const user = (req as IReqUser).user!;
			const rumah = await rumahService.update(id, req.body, user);

			if (!rumah) {
				return response.notFound(res, "Rumah tidak ditemukan");
			}

			return response.success(res, rumah, "Rumah berhasil diperbarui");
		} catch (error) {
			return response.error(res, error, "Gagal memperbarui rumah");
		}
	},

	async deleteRumah(req: Request, res: Response) {
		try {
			const id = req.params.id;

			if (typeof id !== "string") {
				return response.error(res, new Error("ID rumah tidak valid"));
			}

			const user = (req as IReqUser).user!;
			const deleted = await rumahService.delete(id, user);

			if (!deleted) {
				return response.notFound(res, "Rumah tidak ditemukan");
			}

			return response.success(res, null, "Rumah berhasil dihapus");
		} catch (error) {
			return response.error(res, error, "Gagal menghapus rumah");
		}
	},
};

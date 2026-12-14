import { Request, Response } from "express";
import penggunaService from "../services/pengguna.service";
import response from "../utils/response";
import { IReqUser } from "../utils/interface";

export default {
	async getAllPengguna(req: Request, res: Response) {
		try {
			const page = Math.max(1, Number(req.query.page) || 1);
			const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

			const search =
				typeof req.query.search === "string" ? req.query.search.trim() : "";

			const result = await penggunaService.getAll({
				search,
				page,
				limit,
			});

			return response.success(
				res,
				{
					data: result.data,
					meta: {
						page,
						limit,
						totalData: result.totalData,
						totalPage: Math.ceil(result.totalData / limit),
					},
				},
				"Successfully retrieved users",
			);
		} catch (error) {
			return response.error(res, error, "Failed to retrieve users");
		}
	},

	async getPenggunaById(req: Request, res: Response) {
		try {
			const { id } = req.params;

			if (typeof id !== "string") {
				return response.badRequest(res, "ID pengguna tidak valid");
			}

			const pengguna = await penggunaService.getById(id);

			if (!pengguna) {
				return response.notFound(res, "Pengguna tidak ditemukan");
			}

			return response.success(
				res,
				pengguna,
				"Berhasil mengambil data pengguna",
			);
		} catch (error) {
			return response.error(res, error, "Gagal mengambil data pengguna");
		}
	},

	async createPengguna(req: Request, res: Response) {
		try {
			const pengguna = await penggunaService.create(req.body);

			return response.created(res, pengguna, "Pengguna berhasil dibuat");
		} catch (error) {
			return response.error(res, error, "Gagal membuat pengguna");
		}
	},

	async updatePengguna(req: IReqUser, res: Response) {
		try {
			const { id } = req.params;

			if (typeof id !== "string") {
				return response.badRequest(res, "ID pengguna tidak valid");
			}

			const result = await penggunaService.update(
				id,
				req.body,
				req.user!.id_pengguna,
			);

			return response.success(res, result, "Pengguna berhasil diperbarui");
		} catch (error) {
			return response.error(res, error, "Gagal memperbarui pengguna");
		}
	},

	async deletePengguna(req: IReqUser, res: Response) {
		try {
			const { id } = req.params;

			if (typeof id !== "string") {
				return response.badRequest(res, "ID pengguna tidak valid");
			}

			const result = await penggunaService.delete(id, req.user!.id_pengguna);

			return response.success(res, result, "Pengguna berhasil dihapus");
		} catch (error) {
			return response.error(res, error, "Gagal menghapus pengguna");
		}
	},
};

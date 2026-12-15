import { Request, Response } from "express";
import rumahService from "../services/rumah.service";
import response from "../utils/response";
import { IReqUser } from "../utils/interface";

export default {
	async getAllRumah(req: IReqUser, res: Response) {
		try {
			const user = (req as IReqUser).user!;

			const page = Math.max(1, Number(req.query.page) || 1);
			const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

			const search =
				typeof req.query.search === "string" ? req.query.search.trim() : "";

			if (!req.db) {
				return response.error(res, null, "Database connection unavailable");
			}

			const result = await rumahService.getAll(
				user,
				{
					search,
					page,
					limit,
				},
				req.db,
			);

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
				"Successfully retrieved houses",
			);
		} catch (error) {
			return response.error(res, error, "Failed to retrieve houses");
		}
	},

	async getRumahById(req: IReqUser, res: Response) {
		try {
			const id = req.params.id;

			if (typeof id !== "string") {
				return response.error(res, new Error("ID rumah tidak valid"));
			}
			if (!req.db) {
				return response.error(res, null, "Database connection unavailable");
			}

			const user = (req as IReqUser).user!;
			const rumah = await rumahService.getById(id, user, req.db);

			if (!rumah) {
				return response.notFound(res, "Rumah tidak ditemukan");
			}

			return response.success(res, rumah, "Berhasil mengambil data rumah");
		} catch (error) {
			return response.error(res, error, "Gagal mengambil data rumah");
		}
	},

	async createRumah(req: IReqUser, res: Response) {
		try {
			if (!req.db) {
				return response.error(res, null, "Database connection unavailable");
			}
			const user = (req as IReqUser).user!;
			const rumah = await rumahService.create(req.body, user, req.db);

			return response.created(res, rumah, "Rumah berhasil dibuat");
		} catch (error) {
			return response.error(res, error, "Gagal membuat rumah");
		}
	},

	async updateRumah(req: IReqUser, res: Response) {
		try {
			if (!req.db) {
				return response.error(res, null, "Database connection unavailable");
			}
			const id = req.params.id;

			if (typeof id !== "string") {
				return response.error(res, new Error("ID rumah tidak valid"));
			}

			const user = (req as IReqUser).user!;
			const rumah = await rumahService.update(id, req.body, user, req.db);

			if (!rumah) {
				return response.notFound(res, "Rumah tidak ditemukan");
			}

			return response.success(res, rumah, "Rumah berhasil diperbarui");
		} catch (error) {
			return response.error(res, error, "Gagal memperbarui rumah");
		}
	},

	async deleteRumah(req: IReqUser, res: Response) {
		try {
			const id = req.params.id;

			if (typeof id !== "string") {
				return response.error(res, new Error("ID rumah tidak valid"));
			}
			if (!req.db) {
				return response.error(res, null, "Database connection unavailable");
			}

			const user = (req as IReqUser).user!;
			const deleted = await rumahService.delete(id, user, req.db);

			if (!deleted) {
				return response.notFound(res, "Rumah tidak ditemukan");
			}

			return response.success(res, null, "Rumah berhasil dihapus");
		} catch (error) {
			return response.error(res, error, "Gagal menghapus rumah");
		}
	},
};

import { Request, Response } from "express";
import sewaService from "../services/sewa.service";
import response from "../utils/response";
import { IReqUser } from "../utils/interface";

export default {
	async getAllSewa(req: IReqUser, res: Response) {
		try {
			const user = (req as IReqUser).user!;

			const page = Math.max(1, Number(req.query.page) || 1);
			const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

			const search =
				typeof req.query.search === "string" ? req.query.search.trim() : "";

			if (!req.db) {
				return response.error(res, null, "Database connection unavailable");
			}

			const result = await sewaService.getAll(user, {
				search,
				page,
				limit,
			}, req.db);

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
				"Successfully retrieved rental data",
			);
		} catch (error) {
			return response.error(res, error, "Failed to retrieve rental data");
		}
	},

	async getSewaById(req: IReqUser, res: Response) {
		try {
			const id = req.params.id;

			if (typeof id !== "string") {
				return response.error(res, new Error("ID sewa tidak valid"));
			}
			if (!req.db) {
				return response.error(res, null, "Database connection unavailable");
			}

			const user = (req as IReqUser).user!;
			const sewa = await sewaService.getById(id, user, req.db);

			if (!sewa) {
				return response.notFound(res, "Transaksi sewa tidak ditemukan");
			}

			return response.success(res, sewa, "Successfully retrieved rental data");
		} catch (error) {
			return response.error(res, error, "Failed to retrieve rental data");
		}
	},

	async createSewa(req: IReqUser, res: Response) {
		try {
			if (!req.db) {
				return response.error(res, null, "Database connection unavailable");
			}
			const user = (req as IReqUser).user!;
			const sewa = await sewaService.create(req.body, user, req.db);

			return response.created(
				res,
				sewa,
				"Rental transaction successfully created"
			);
		} catch (error) {
			return response.error(res, error, "Failed to create rental transaction");
		}
	},

	async updateSewa(req: IReqUser, res: Response) {
		try {
			const id = req.params.id;

			if (typeof id !== "string") {
				return response.error(res, new Error("ID sewa tidak valid"));
			}
			if (!req.db) {
				return response.error(res, null, "Database connection unavailable");
			}

			const user = (req as IReqUser).user!;
			const sewa = await sewaService.update(id, req.body, user, req.db);

			if (!sewa) {
				return response.notFound(res, "Transaksi sewa tidak ditemukan");
			}

			return response.success(
				res,
				sewa,
				"Rental transaction successfully updated",
			);
		} catch (error) {
			return response.error(res, error, "Failed to update rental transaction");
		}
	},

	async deleteSewa(req: IReqUser, res: Response) {
		try {
			const user = (req as IReqUser).user!;
			const id = String(req.params.id);
			if (!req.db) {
				return response.error(res, null, "Database connection unavailable");
			}

			const result = await sewaService.delete(id, user, req.db);

			if (!result) {
				return response.notFound(res, "Sewa tidak ditemukan");
			}

			return response.success(res, null, "Successfully deleted rental");
		} catch (error) {
			return response.error(res, error);
		}
	},
};

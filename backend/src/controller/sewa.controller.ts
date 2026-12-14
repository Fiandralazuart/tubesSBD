import { Request, Response } from "express";
import sewaService from "../services/sewa.service";
import response from "../utils/response";
import { IReqUser } from "../utils/interface";

export default {
	async getAllSewa(req: Request, res: Response) {
		try {
			const user = (req as IReqUser).user!;

			const page = Math.max(1, Number(req.query.page) || 1);
			const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

			const search =
				typeof req.query.search === "string" ? req.query.search.trim() : "";

			const result = await sewaService.getAll(user, {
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
				"Successfully retrieved rental data",
			);
		} catch (error) {
			return response.error(res, error, "Failed to retrieve rental data");
		}
	},

	async getSewaById(req: Request, res: Response) {
		try {
			const id = req.params.id;

			if (typeof id !== "string") {
				return response.error(res, new Error("ID sewa tidak valid"));
			}

			const user = (req as IReqUser).user!;
			const sewa = await sewaService.getById(id, user);

			if (!sewa) {
				return response.notFound(res, "Transaksi sewa tidak ditemukan");
			}

			return response.success(res, sewa, "Successfully retrieved rental data");
		} catch (error) {
			return response.error(res, error, "Failed to retrieve rental data");
		}
	},

	async createSewa(req: Request, res: Response) {
		try {
			const user = (req as IReqUser).user!;
			const sewa = await sewaService.create(req.body, user);

			return response.created(
				res,
				sewa,
				"Rental transaction successfully created",
			);
		} catch (error) {
			return response.error(res, error, "Failed to create rental transaction");
		}
	},

	async updateSewa(req: Request, res: Response) {
		try {
			const id = req.params.id;

			if (typeof id !== "string") {
				return response.error(res, new Error("ID sewa tidak valid"));
			}

			const user = (req as IReqUser).user!;
			const sewa = await sewaService.update(id, req.body, user);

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

	async deleteSewa(req: Request, res: Response) {
		try {
			const id = req.params.id;

			if (typeof id !== "string") {
				return response.error(res, new Error("ID sewa tidak valid"));
			}

			const deleted = await sewaService.delete(id);

			if (!deleted) {
				return response.notFound(res, "Transaksi sewa tidak ditemukan");
			}

			return response.success(
				res,
				null,
				"Rental transaction successfully deleted",
			);
		} catch (error) {
			return response.error(res, error, "Failed to delete rental transaction");
		}
	},
};

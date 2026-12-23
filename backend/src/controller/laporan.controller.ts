import { Response } from "express";
import laporanService from "../services/laporan.service";
import response from "../utils/response";
import { IReqUser } from "../utils/interface";

export default {
	async pendapatanBulanan(req: IReqUser, res: Response) {
		try {
			if (!req.db) {
				return response.error(res, null, "Database connection unavailable");
			}

			const result = await laporanService.pendapatanBulanan(req.db);

			return response.success(
				res,
				result,
				"Berhasil mendapatkan laporan pendapatan bulanan",
			);
		} catch (error) {
			return response.error(
				res,
				error,
				"Gagal mendapatkan laporan pendapatan bulanan",
			);
		}
	},

	async topRumah(req: IReqUser, res: Response) {
		try {
			if (!req.db) {
				return response.error(res, null, "Database connection unavailable");
			}

			const result = await laporanService.topRumah(req.db);

			return response.success(
				res,
				result,
				"Berhasil mendapatkan laporan rumah terlaris",
			);
		} catch (error) {
			return response.error(
				res,
				error,
				"Gagal mendapatkan laporan rumah terlaris",
			);
		}
	},
};

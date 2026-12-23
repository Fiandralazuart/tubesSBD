import { Request, Response } from "express";
import sqlInjectionService from "../services/sqlInjection.service";

class SqlInjectionController {
	async vulnerableSearch(req: Request, res: Response) {
		try {
			const search = String(req.query.search ?? "");

			const result = await sqlInjectionService.searchVulnerable(search);

			res.status(200).json({
				meta: {
					status: 200,
					message: "Vulnerable search successful",
				},
				data: result,
			});
		} catch (error) {
			res.status(500).json({
				meta: {
					status: 500,
					message: "Query failed",
				},
				error: error instanceof Error ? error.message : "Unknown error",
			});
		}
	}

	async secureSearch(req: Request, res: Response) {
		try {
			const search = String(req.query.search ?? "");

			if (search.length > 100) {
				res.status(400).json({
					meta: {
						status: 400,
						message: "Search input is too long",
					},
				});
				return;
			}

			const result = await sqlInjectionService.searchSecure(search);

			res.status(200).json({
				meta: {
					status: 200,
					message: "Secure search successful",
				},
				data: result,
			});
		} catch {
			res.status(500).json({
				meta: {
					status: 500,
					message: "Query failed",
				},
			});
		}
	}
}

export default new SqlInjectionController();

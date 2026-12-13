import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import response from "../utils/response";

export const validate = (schema: z.ZodType) => {
	return (req: Request, res: Response, next: NextFunction) => {
		const result = schema.safeParse(req.body);

		if (!result.success) {
			return response.error(res, result.error, "Validasi gagal");
		}

		req.body = result.data;
		next();
	};
};

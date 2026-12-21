import { RequestHandler } from "express";

import { IReqUser } from "../utils/interface";
import response from "../utils/response";

const profileMiddleware: RequestHandler = (req, res, next) => {
	const reqUser = req as IReqUser;
	const user = reqUser.user;

	if (!user) {
		return response.unauthorized(res, "Unauthorized");
	}

	if (user.peran === "ADMIN") {
		next();
		return;
	}

	if (
		(user.peran === "PEMILIK" || user.peran === "PENYEWA") &&
		req.params.id === user.id_pengguna
	) {
		if (
			req.body?.peran !== undefined ||
			req.body?.kata_sandi !== undefined
		) {
			return response.forbidden(
				res,
				"You cannot change your role or password through this endpoint",
			);
		}

		next();
		return;
	}

	return response.forbidden(
		res,
		"You can only access your own profile",
	);
};

export default profileMiddleware;

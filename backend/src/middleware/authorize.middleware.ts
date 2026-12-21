import { RequestHandler } from "express";
import { IReqUser } from "../utils/interface";
import response from "../utils/response";

type UserRole = "ADMIN" | "PEMILIK" | "PENYEWA" | "AUTH";

const authorizeMiddleware = (...allowedRoles: UserRole[]): RequestHandler => {
	return (req, res, next) => {
		const user = (req as IReqUser).user;

		if (!user) {
			return response.unauthorized(res, "Unauthorized");
		}

		if (!allowedRoles.includes(user.peran)) {
			return response.forbidden(
				res,
				"You do not have permission to access this resource",
			);
		}

		next();
	};
};

export default authorizeMiddleware;

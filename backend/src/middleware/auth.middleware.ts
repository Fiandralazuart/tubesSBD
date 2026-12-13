import { IReqUser, IUserToken } from "../utils/interface";
import { Response, NextFunction, RequestHandler } from "express";
import response from "../utils/response";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../utils/env";

export const getUserData = (token: string): IUserToken => {
	return jwt.verify(token, JWT_SECRET) as IUserToken;
};

const authMiddleware: RequestHandler = (
	req,
	res: Response,
	next: NextFunction,
) => {
	const authorization = req.headers.authorization;

	if (!authorization) {
		return response.unauthorized(res, "Unauthorized");
	}

	const [prefix, token] = authorization.split(" ");

	if (prefix !== "Bearer" || !token) {
		return response.unauthorized(res, "Invalid authorization format");
	}

	try {
		const user = getUserData(token);

		(req as IReqUser).user = user;

		next();
	} catch (error) {
		return response.unauthorized(res, "Invalid or expired token");
	}
};

export default authMiddleware;

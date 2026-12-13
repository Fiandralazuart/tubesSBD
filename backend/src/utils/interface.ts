import { Request } from "express";

export interface IUserToken {
	id_pengguna: string;
	peran: "ADMIN" | "PEMILIK" | "PENYEWA";
}

export interface IReqUser extends Request {
	user?: IUserToken;
}

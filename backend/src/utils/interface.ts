import { Request } from "express";
import { Pool } from "mysql2/promise";


export interface IUserToken {
	id_pengguna: string;
	peran: "ADMIN" | "PEMILIK" | "PENYEWA" | "AUTH";
}

export interface IReqUser extends Request {
	user?: IUserToken;
	db?: Pool;
}

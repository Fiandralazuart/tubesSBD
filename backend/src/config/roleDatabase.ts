import { IUserToken } from "../utils/interface";
import { adminPool, authPool, pemilikPool, penyewaPool } from "./database";


const roleDatabase: Record<IUserToken["peran"], typeof adminPool> = {
	ADMIN: adminPool,
	PEMILIK: pemilikPool,
	PENYEWA: penyewaPool,
	AUTH: authPool,
};

export function getDatabaseByRole(role: IUserToken["peran"]) {
	return roleDatabase[role];
}

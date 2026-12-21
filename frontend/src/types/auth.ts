export interface LoginDTO {
	surel: string;
	password: string;
}

export interface RegisterDTO {
	nama: string;
	surel: string;
	password: string;
	no_telepon: string;
	peran: "PEMILIK" | "PENYEWA";
}

export interface ILogin {
	surel: string;
	kata_sandi: string;
}

export type PenggunaRole = "ADMIN" | "PEMILIK" | "PENYEWA";

export interface LoginUser {
	id_pengguna: string;
	nama: string;
	surel: string;
	peran: PenggunaRole;
}

export interface LoginResponse {
	token: string;
	user: LoginUser;
}

export interface ApiResponse<T> {
	success: boolean;
	message: string;
	data: T;
}

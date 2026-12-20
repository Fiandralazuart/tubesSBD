export type PenggunaRole = "ADMIN" | "PEMILIK" | "PENYEWA";

// Data pengguna dari backend
export interface IPengguna {
	id_pengguna: string;
	nama: string;
	surel: string;
	no_telepon: string;
	alamat: string | null;
	peran: PenggunaRole;
	dibuat_pada: string;
}

// Data pengguna untuk kebutuhan frontend
export interface User {
	id: string;
	name: string;
	email: string;
	phone: string;
	role: PenggunaRole;
	createdAt: string;
}

// DTO untuk membuat pengguna
export interface CreatePenggunaDTO {
	nama: string;
	surel: string;
	kata_sandi: string;
	no_telepon: string;
	alamat?: string | null;
	peran: PenggunaRole;
}

// DTO untuk memperbarui pengguna
export interface UpdatePenggunaDTO {
	nama?: string;
	surel?: string;
	no_telepon?: string;
	alamat?: string | null;
	peran?: PenggunaRole;
}

// DTO untuk mengganti kata sandi
export interface ChangePasswordDTO {
	kata_sandi_lama: string;
	kata_sandi_baru: string;
}

export interface Params {
	search?: string;
	page?: number;
	limit?: number;
}


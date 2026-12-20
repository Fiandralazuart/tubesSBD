export type TipeRumah = "RUMAH" | "VILA" | "APARTEMEN" | "PAVILIUN";

// Data rumah dari backend (tabel `rumah`)
export interface IRumah {
	id_rumah: string | number;
	id_pengguna: string | number;
	nama_properti: string;
	kota: string;
	alamat: string;
	harga_per_malam: string | number;
	tipe: TipeRumah;
	status_publikasi: boolean | number;
	dibuat_pada: string;
}

// Data properti untuk kebutuhan frontend
export interface Property {
	id: string;
	name: string;
	city: string;
	address: string;
	pricePerNight: number;
	type: TipeRumah;
	createdAt: string;
}

export interface Meta {
	page: number;
	limit: number;
	totalData: number;
	totalPage: number;
}

export interface Params {
	search?: string;
	page?: number;
	limit?: number;
}

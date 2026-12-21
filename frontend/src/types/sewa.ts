export type StatusSewa =
	| "MENUNGGU"
	| "DISETUJUI"
	| "BERLANGSUNG"
	| "SELESAI"
	| "DIBATALKAN";

export type StatusPengembalian = "TIDAK_ADA" | "MENUNGGU" | "DIKEMBALIKAN";

// Data sewa dari backend (tabel `sewa` + join rumah & pengguna)
export interface ISewa {
	id_sewa: string | number;
	id_pengguna: string | number;
	id_rumah: string | number;
	nama_penyewa?: string;
	nama_properti?: string;
	kota?: string;
	tanggal_mulai: string;
	tanggal_selesai: string;
	jumlah_malam: number;
	total_harga: string | number;
	status_sewa: StatusSewa;
	status_pengembalian: StatusPengembalian;
	jumlah_pengembalian: string | number;
	alasan_pembatalan: string | null;
	dibuat_pada: string;
}

// Data sewa untuk kebutuhan frontend
export interface Rental {
	id: string;
	code: string;
	propertyId: string;
	propertyName: string;
	city: string;
	tenantName: string;
	startDate: string;
	endDate: string;
	nights: number;
	total: number;
	status: StatusSewa;
	refundStatus: StatusPengembalian;
	refundAmount: number;
	cancelReason: string | null;
	createdAt: string;
}

// DTO membuat sewa (POST /sewa)
export interface CreateSewaDTO {
	id_rumah: string;
	tanggal_mulai: string; // YYYY-MM-DD
	tanggal_selesai: string; // YYYY-MM-DD
}

// DTO memperbarui status sewa (PUT /sewa/:id)
export interface UpdateSewaDTO {
	status_sewa: Exclude<StatusSewa, "MENUNGGU">;
	alasan_pembatalan?: string;
}

export const rentalCode = (id: string | number) =>
	`RNT-${String(id).padStart(5, "0")}`;

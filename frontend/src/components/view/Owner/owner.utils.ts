import { IRumah } from "@/src/types/rumah";
import { ISewa, Rental, rentalCode } from "@/src/types/sewa";
import { OwnerProperty } from "./owner.types";

export const toProperty = (rumah: IRumah): OwnerProperty => ({
	id: String(rumah.id_rumah),
	name: rumah.nama_properti,
	city: rumah.kota,
	address: rumah.alamat,
	pricePerNight: Number(rumah.harga_per_malam),
	type: rumah.tipe,
	// MySQL mengirim BOOLEAN sebagai 0/1
	isPublished: Boolean(rumah.status_publikasi),
	createdAt: rumah.dibuat_pada,
});

export const toRental = (sewa: ISewa): Rental => ({
	id: String(sewa.id_sewa),
	code: rentalCode(sewa.id_sewa),
	propertyId: String(sewa.id_rumah),
	propertyName: sewa.nama_properti ?? "-",
	city: sewa.kota ?? "-",
	tenantName: sewa.nama_penyewa ?? "-",
	startDate: sewa.tanggal_mulai,
	endDate: sewa.tanggal_selesai,
	nights: Number(sewa.jumlah_malam),
	total: Number(sewa.total_harga),
	status: sewa.status_sewa,
	refundStatus: sewa.status_pengembalian,
	refundAmount: Number(sewa.jumlah_pengembalian),
	cancelReason: sewa.alasan_pembatalan,
	createdAt: sewa.dibuat_pada,
});

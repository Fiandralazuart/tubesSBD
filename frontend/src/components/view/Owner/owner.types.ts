import { Property, TipeRumah } from "@/src/types/rumah";

export interface OwnerProperty extends Property {
	isPublished: boolean;
}

// Body POST /rumah dan PUT /rumah/:id (id pemilik diambil backend dari token)
export interface PropertyDTO {
	nama_properti: string;
	kota: string;
	alamat: string;
	harga_per_malam: number;
	tipe: TipeRumah;
	status_publikasi: boolean;
}

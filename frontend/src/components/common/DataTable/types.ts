import { ReactNode } from "react";

export interface Column<T> {
	key: keyof T | "actions";
	title: string;
	className?: string;
}

export interface DataTableProps<T> {
	title?: string;
	description?: string;

	data: T[];
	columns: Column<T>[];

	renderCell: (item: T, key: keyof T | "actions") => ReactNode;

	loading?: boolean;

	search?: string;
	onSearch?: (value: string) => void;
	searchPlaceholder?: string;

	// Elemen tambahan di samping kolom pencarian (contoh: filter status)
	toolbar?: ReactNode;
	// Elemen di sisi kanan toolbar (contoh: jumlah data)
	summary?: ReactNode;

	addLabel?: string;
	onAdd?: () => void;

	totalData?: number;

	page?: number;
	totalPage?: number;

	limit?: number;
	onLimitChange?: (value: number) => void;

	onPageChange?: (page: number) => void;

	// "default": tampilan bawaan (admin). "soft": tampilan card bulat (tenant).
	variant?: "default" | "soft";
	// Nama data pada ringkasan footer, contoh: "rentals" -> "Showing 1–10 of 25 rentals"
	itemLabel?: string;
	// Tampilkan pilihan jumlah baris per halaman (default: true)
	showLimit?: boolean;
	// Pesan saat data kosong
	emptyMessage?: string;
	className?: string;
}

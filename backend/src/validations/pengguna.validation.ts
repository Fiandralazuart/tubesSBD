import { z } from "zod";

export const createPenggunaSchema = z.object({
	nama: z
		.string()
		.trim()
		.min(1, "Nama wajib diisi")
		.max(100, "Nama maksimal 100 karakter"),

	surel: z
		.string()
		.trim()
		.email("Format email tidak valid")
		.max(150, "Email maksimal 150 karakter"),

	kata_sandi: z
		.string()
		.min(8, "Password minimal 8 karakter")
		.max(255, "Password terlalu panjang"),

	no_telepon: z
		.string()
		.trim()
		.min(10, "Nomor telepon minimal 10 karakter")
		.max(20, "Nomor telepon maksimal 20 karakter"),

	alamat: z.string().nullable().optional(),

	peran: z.enum(["ADMIN", "PEMILIK", "PENYEWA"]),
});

export const updatePenggunaSchema = createPenggunaSchema
	.omit({ kata_sandi: true })
	.partial()
	.refine((data) => Object.keys(data).length > 0, {
		message: "Minimal satu data harus diperbarui",
	});

export type CreatePenggunaInput = z.infer<typeof createPenggunaSchema>;

export type UpdatePenggunaInput = z.infer<typeof updatePenggunaSchema>;

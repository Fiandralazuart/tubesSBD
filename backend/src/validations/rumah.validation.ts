import { z } from "zod";

export const createRumahSchema = z.object({
	id_pengguna: z
		.string()
		.regex(/^[1-9]\d*$/)
		.optional(),
	nama_properti: z.string().trim().min(1).max(150),
	kota: z.string().trim().min(1).max(100),
	alamat: z.string().trim().min(1),
	harga_per_malam: z.coerce.number().positive(),
	tipe: z.enum(["RUMAH", "VILA", "APARTEMEN", "PAVILIUN"]),
	status_publikasi: z.boolean().optional(),
});

export const updateRumahSchema = createRumahSchema
	.omit({ id_pengguna: true })
	.partial()
	.refine((data) => Object.keys(data).length > 0, {
		message: "Minimal satu data harus diperbarui",
	});

export type CreateRumahInput = z.infer<typeof createRumahSchema>;
export type UpdateRumahInput = z.infer<typeof updateRumahSchema>;

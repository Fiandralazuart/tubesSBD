import { z } from "zod";

export const createSewaSchema = z
	.object({
		id_rumah: z.string().regex(/^[1-9]\d*$/),
		tanggal_mulai: z.coerce.date(),
		tanggal_selesai: z.coerce.date(),
	})
	.refine((data) => data.tanggal_selesai > data.tanggal_mulai, {
		message: "Tanggal selesai harus setelah tanggal mulai",
		path: ["tanggal_selesai"],
	});

export const updateSewaSchema = z.object({
	status_sewa: z.enum(["DISETUJUI", "BERLANGSUNG", "SELESAI", "DIBATALKAN"]),
	alasan_pembatalan: z.string().trim().max(500).optional(),
});

export type CreateSewaInput = z.infer<typeof createSewaSchema>;
export type UpdateSewaInput = z.infer<typeof updateSewaSchema>;

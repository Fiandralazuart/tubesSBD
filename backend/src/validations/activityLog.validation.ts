import { z } from "zod";

export const createActivityLogSchema = z.object({
	id_pengguna: z.string().regex(/^[1-9]\d*$/),
	aktivitas: z.string().trim().min(1).max(500),
	tabel_terkait: z.string().trim().min(1).max(100),
	id_data: z
		.string()
		.regex(/^[1-9]\d*$/)
		.nullable()
		.optional(),
});

export const activityLogIdSchema = z.object({
	id: z.string().regex(/^[1-9]\d*$/),
});

export type CreateActivityLogInput = z.infer<typeof createActivityLogSchema>;

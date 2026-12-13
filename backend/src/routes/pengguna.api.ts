import express from "express";
import authMiddleware from "../middleware/auth.middleware";

import penggunaController from "../controller/pengguna.controller";
import { validate } from "../middleware/validate";

import {
	createPenggunaSchema,
	updatePenggunaSchema,
} from "../validations/pengguna.validation";
import authorizeMiddleware from "../middleware/authorize.middleware";

const router = express.Router();

router
	.route("/pengguna")
	.get(
		authMiddleware,
		authorizeMiddleware("ADMIN"),
		penggunaController.getAllPengguna,
	)
	.post(
		authMiddleware,
		authorizeMiddleware("ADMIN"),
		validate(createPenggunaSchema),
		penggunaController.createPengguna,
	);

router
	.route("/pengguna/:id")
	.get(
		authMiddleware,
		authorizeMiddleware("ADMIN"),
		penggunaController.getPenggunaById,
	)
	.put(
		authMiddleware,
		authorizeMiddleware("ADMIN"),
		validate(updatePenggunaSchema),
		penggunaController.updatePengguna,
	)
	.delete(
		authMiddleware,
		authorizeMiddleware("ADMIN"),
		penggunaController.deletePengguna,
	);

export default router;

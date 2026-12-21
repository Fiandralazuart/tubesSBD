import express from "express";
import authMiddleware from "../middleware/auth.middleware";

import penggunaController from "../controller/pengguna.controller";
import { validate } from "../middleware/validate";

import {
	changePasswordSchema,
	createPenggunaSchema,
	updatePenggunaSchema,
} from "../validations/pengguna.validation";
import authorizeMiddleware from "../middleware/authorize.middleware";
import profileMiddleware from "../middleware/profile.middleware";

const router = express.Router();

router
	.route("/")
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
	.route("/:id")
	.get(
		authMiddleware,
		profileMiddleware,
		penggunaController.getPenggunaById,
	)
	.put(
		authMiddleware,
		profileMiddleware,
		validate(updatePenggunaSchema),
		penggunaController.updatePengguna,
	)
	.delete(
		authMiddleware,
		authorizeMiddleware("ADMIN"),
		penggunaController.deletePengguna,
	);

router
	.route("/:id/password")
	.put(
		authMiddleware,
		profileMiddleware,
		validate(changePasswordSchema),
		penggunaController.changePassword,
	);

export default router;

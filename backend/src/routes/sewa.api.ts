import express from "express";
import authMiddleware from "../middleware/auth.middleware";
import authorizeMiddleware from "../middleware/authorize.middleware";
import sewaController from "../controller/sewa.controller";
import { validate } from "../middleware/validate";
import {
	createSewaSchema,
	updateSewaSchema,
} from "../validations/sewa.validation";

const router = express.Router();

router
	.route("/")
	.get(authMiddleware, sewaController.getAllSewa)
	.post(
		authMiddleware,
		authorizeMiddleware("PENYEWA"),
		validate(createSewaSchema),
		sewaController.createSewa,
	);

router
	.route("/:id")
	.get(authMiddleware, sewaController.getSewaById)
	.put(
		authMiddleware,
		authorizeMiddleware("ADMIN", "PEMILIK", "PENYEWA"),
		validate(updateSewaSchema),
		sewaController.updateSewa,
	)
	.delete(
		authMiddleware,
		authorizeMiddleware("ADMIN"),
		sewaController.deleteSewa,
	);

export default router;

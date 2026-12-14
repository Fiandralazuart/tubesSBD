import express from "express";
import authMiddleware from "../middleware/auth.middleware";
import authorizeMiddleware from "../middleware/authorize.middleware";
import rumahController from "../controller/rumah.controller";
import { validate } from "../middleware/validate";
import {
	createRumahSchema,
	updateRumahSchema,
} from "../validations/rumah.validation";

const router = express.Router();

router
	.route("/")
	.get(authMiddleware, rumahController.getAllRumah)
	.post(
		authMiddleware,
		authorizeMiddleware("ADMIN", "PEMILIK"),
		validate(createRumahSchema),
		rumahController.createRumah,
	);

router
	.route("/:id")
	.get(authMiddleware, rumahController.getRumahById)
	.put(
		authMiddleware,
		authorizeMiddleware("ADMIN", "PEMILIK"),
		validate(updateRumahSchema),
		rumahController.updateRumah,
	)
	.delete(
		authMiddleware,
		authorizeMiddleware("ADMIN", "PEMILIK"),
		rumahController.deleteRumah,
	);

export default router;

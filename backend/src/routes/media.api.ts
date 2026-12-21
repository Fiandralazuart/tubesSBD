import express from "express";
import mediaController from "../controller/media.controller";
import authController from "../controller/auth.controller";
import authMiddleware from "../middleware/auth.middleware";
import mediaMiddleware from "../middleware/media.middleware";

const router = express.Router();

router.route("/login").post(authController.login);

router.post(
	"/media/upload-single",
	[authMiddleware, mediaMiddleware.single("file")],
	mediaController.single,
);
router.post(
	"/media/upload-multiple",
	[authMiddleware, mediaMiddleware.single("files")],
	mediaController.multiple,
);
router.delete("/media/remove", authMiddleware, mediaController.remove);

export default router;

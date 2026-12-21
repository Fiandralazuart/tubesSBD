import express from "express";
import authController from "../controller/auth.controller";
import authMiddleware from "../middleware/auth.middleware";

const router = express.Router();

router.route("/login").post(authController.login);
router.route("/aboutMe").get(authMiddleware, authController.aboutMe);

export default router;

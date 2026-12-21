import express from "express";
import authController from "../controller/auth.controller";
import authMiddleware from "../middleware/auth.middleware";
import { validate } from "../middleware/validate";
import { registerSchema } from "../validations/auth.validation";

const router = express.Router();

router.route("/login").post(authController.login);
router.route("/register").post(validate(registerSchema), authController.register);
router.route("/aboutMe").get(authMiddleware, authController.aboutMe);

export default router;

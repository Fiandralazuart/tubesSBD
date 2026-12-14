import express from "express";
import activityLogController from "../controller/activityLog.controller";
import authMiddleware from "../middleware/auth.middleware";
import authorizeMiddleware from "../middleware/authorize.middleware";

const router = express.Router();

router.use(authMiddleware);
router.use(authorizeMiddleware("ADMIN"));

router.route("/").get(activityLogController.getAllActivityLog);

router.route("/:id").get(activityLogController.getActivityLogById);

export default router;

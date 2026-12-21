import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware";
import authorizeMiddleware from "../middleware/authorize.middleware";
import backupController from "../controller/backup.controller";

const router = Router();

router.use(authMiddleware);
router.use(authorizeMiddleware("ADMIN"));

router.post("/", backupController.createBackup);

router.get("/", backupController.getBackupHistory);

router.get("/:id", backupController.getBackupDetail);

router.get("/:id/download", backupController.downloadBackup);

router.delete("/:id", backupController.deleteBackup);

router.post("/:id/restore", backupController.restoreBackup);

export default router;

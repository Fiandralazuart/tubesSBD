import express from "express";
import laporanController from "../controller/laporan.controller";
import authMiddleware from "../middleware/auth.middleware";
import authorizeMiddleware from "../middleware/authorize.middleware";

const router = express.Router();

router.use(authMiddleware);
router.use(authorizeMiddleware("ADMIN"));

router.get("/pendapatan-bulanan", laporanController.pendapatanBulanan);
router.get("/top-rumah", laporanController.topRumah);

export default router;

import express from "express";
import pengunaApi from "./pengguna.api";
import authApi from "./auth.api";
import rumahApi from "./rumah.api";
import sewaApi from "./sewa.api";
import activityLogApi from "./activityLog.api";
import mediaApi from "./media.api";
import laporanApi from "./laporan.api";
import sqlApi from "./sqlInjection.api";

const router = express.Router();

router.use("/auth", authApi);
router.use("/pengguna", pengunaApi);
router.use("/rumah", rumahApi);
router.use("/sewa", sewaApi);
router.use("/activityLog", activityLogApi);
router.use("/laporan", laporanApi);
router.use("/", mediaApi);
router.use("/lab", sqlApi);

export default router;

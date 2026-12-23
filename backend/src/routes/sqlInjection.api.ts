import express from "express";
import authMiddleware from "../middleware/auth.middleware";
import authorizeMiddleware from "../middleware/authorize.middleware";

import sqlInjectionController from "../controller/sqlInjection.controller";

const router = express.Router();

router.get("/vulnerable/rumah", sqlInjectionController.vulnerableSearch);

router.get(
	"/secure/rumah",
	authMiddleware,
	authorizeMiddleware("ADMIN"),
	sqlInjectionController.secureSearch,
);

export default router;

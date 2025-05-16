import { Router } from "express";
import authController from "../controllers/authController";

const router = Router();

// Session initialization endpoint
router.post("/auth/initialize", authController.initializeSession);

// Authentication status check endpoint
router.get("/auth/status/:sessionId", authController.checkAuthStatus);

// User authentication simulation (in real implementation, this would be done in the mobile app)
router.post("/auth/authenticate", authController.authenticateUser);

// Token verification endpoint
router.post("/auth/verify", authController.verifyToken);

export default router;

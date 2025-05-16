import { Router } from "express";
import verificationController from "../controllers/verificationController";

const router = Router();

// QR code generation endpoint (cross-device)
router.post("/auth/qr", verificationController.generateQRCode);

// Authentication link generation endpoint (same-device)
router.post("/auth/link", verificationController.generateAuthLink);

// Authentication status check endpoint
router.get("/auth/status/:sessionId", verificationController.checkAuthStatus);

// Authentication callback handling endpoint
router.get("/auth/callback", verificationController.handleAuthCallback);

// Token verification endpoint
router.post("/auth/verify", verificationController.verifyToken);

export default router;

import { Router } from "express";
import homeController from "../controllers/homeController";

const router = Router();

// Homepage
router.get("/", homeController.showHomePage);

// Authentication start page (QR code - cross-device)
router.get("/auth/qr", homeController.showQrAuthPage);

// Authentication start page (link - same-device)
router.get("/auth/link", homeController.showLinkAuthPage);

// Authentication callback handling (redirected from verification server)
router.get("/auth/callback", homeController.handleAuthCallback);

// Profile page (after authentication)
router.get("/profile", homeController.showProfilePage);

export default router;

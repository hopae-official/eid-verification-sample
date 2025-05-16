// src/controllers/verificationController.ts
import { Request, Response } from "express";
import verificationService from "../services/verificationService";

const verificationController = {
  // QR code generation (cross-device)
  generateQRCode: async (req: Request, res: Response) => {
    try {
      const { callbackUrl } = req.body;

      if (!callbackUrl) {
        return res.status(400).json({ error: "Callback URL is required" });
      }

      const qrData = await verificationService.createQRCodeSession(callbackUrl);
      return res.status(200).json(qrData);
    } catch (error) {
      console.error("Error generating QR code:", error);
      return res.status(500).json({ error: "Failed to generate QR code" });
    }
  },

  // Authentication link generation (same-device)
  generateAuthLink: async (req: Request, res: Response) => {
    try {
      const { callbackUrl } = req.body;

      if (!callbackUrl) {
        return res.status(400).json({ error: "Callback URL is required" });
      }

      const linkData = await verificationService.createAuthLinkSession(callbackUrl);
      return res.status(200).json(linkData);
    } catch (error) {
      console.error("Error generating auth link:", error);
      return res.status(500).json({ error: "Failed to generate authentication link" });
    }
  },

  // Authentication status check
  checkAuthStatus: async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.params;

      if (!sessionId) {
        return res.status(400).json({ error: "Session ID is required" });
      }

      const status = await verificationService.checkSessionStatus(sessionId);
      return res.status(200).json(status);
    } catch (error) {
      console.error("Error checking auth status:", error);
      return res.status(500).json({ error: "Failed to check authentication status" });
    }
  },

  // Authentication callback handling
  handleAuthCallback: async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.query;

      if (!sessionId || typeof sessionId !== "string") {
        return res.status(400).json({ error: "Session ID is required" });
      }

      const callbackResult = await verificationService.processAuthCallback(sessionId);

      // Redirect to the original application
      if (callbackResult.redirectUrl) {
        return res.redirect(`${callbackResult.redirectUrl}?idToken=${callbackResult.idToken}`);
      }

      return res.status(200).json(callbackResult);
    } catch (error) {
      console.error("Error handling auth callback:", error);
      return res.status(500).json({ error: "Failed to process authentication callback" });
    }
  },

  // Token verification
  verifyToken: async (req: Request, res: Response) => {
    try {
      const { token } = req.body;

      if (!token) {
        return res.status(400).json({ error: "Token is required" });
      }

      const verificationResult = await verificationService.verifyIdToken(token);
      return res.status(200).json(verificationResult);
    } catch (error) {
      console.error("Error verifying token:", error);
      return res.status(500).json({ error: "Token verification failed" });
    }
  },
};

export default verificationController;

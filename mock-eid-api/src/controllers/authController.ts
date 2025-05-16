// src/controllers/authController.ts
import { Request, Response } from "express";
import authService from "../services/authService";

const authController = {
  // Initialize a new authentication session
  initializeSession: async (req: Request, res: Response) => {
    try {
      const { redirectUrl } = req.body;

      if (!redirectUrl) {
        return res.status(400).json({ error: "Redirect URL is required" });
      }

      const sessionData = await authService.createSession(redirectUrl);
      return res.status(200).json(sessionData);
    } catch (error) {
      console.error("Error initializing session:", error);
      return res.status(500).json({ error: "Failed to initialize session" });
    }
  },

  // Check authentication status
  checkAuthStatus: async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.params;

      if (!sessionId) {
        return res.status(400).json({ error: "Session ID is required" });
      }

      const status = await authService.getSessionStatus(sessionId);
      return res.status(200).json(status);
    } catch (error) {
      console.error("Error checking auth status:", error);
      return res.status(500).json({ error: "Failed to check authentication status" });
    }
  },

  // User authentication (simulation)
  authenticateUser: async (req: Request, res: Response) => {
    try {
      const { sessionId, userId, userCredentials } = req.body;

      if (!sessionId || !userId) {
        return res.status(400).json({ error: "Session ID and User ID are required" });
      }

      const authResult = await authService.authenticateUser(sessionId, userId, userCredentials);
      return res.status(200).json(authResult);
    } catch (error) {
      console.error("Error authenticating user:", error);
      return res.status(500).json({ error: "Authentication failed" });
    }
  },

  // Token verification
  verifyToken: async (req: Request, res: Response) => {
    try {
      const { token } = req.body;

      if (!token) {
        return res.status(400).json({ error: "Token is required" });
      }

      const verificationResult = await authService.verifyToken(token);
      return res.status(200).json(verificationResult);
    } catch (error) {
      console.error("Error verifying token:", error);
      return res.status(500).json({ error: "Token verification failed" });
    }
  },
};

export default authController;

import { Request, Response } from "express";
import axios from "axios";
import QRCode from "qrcode";

// Environment variables
const VERIFICATION_SERVER_URL = process.env.VERIFICATION_SERVER_URL || "http://localhost:3001/api";
const CLIENT_BASE_URL = process.env.CLIENT_BASE_URL || "http://localhost:3000";

const homeController = {
  // Homepage
  showHomePage: (req: Request, res: Response) => {
    res.render("home", {
      title: "eID Verification Demo",
    });
  },

  // QR code authentication page (cross-device)
  showQrAuthPage: async (req: Request, res: Response) => {
    try {
      // Request QR code session creation from verification server
      const response = await axios.post(`${VERIFICATION_SERVER_URL}/auth/qr`, {
        callbackUrl: `${CLIENT_BASE_URL}/auth/callback`,
      });

      const { sessionId, qrCodeData } = response.data;

      // Generate QR code image
      const qrCodeImage = await QRCode.toDataURL(qrCodeData);

      res.render("qr-auth", {
        title: "Scan QR Code",
        sessionId,
        qrCodeImage,
      });
    } catch (error) {
      console.error("Error showing QR page:", error);
      res.status(500).render("error", {
        message: "Failed to generate QR code",
      });
    }
  },

  // Link authentication page (same-device)
  showLinkAuthPage: async (req: Request, res: Response) => {
    try {
      // Request authentication link session creation from verification server
      const response = await axios.post(`${VERIFICATION_SERVER_URL}/auth/link`, {
        callbackUrl: `${CLIENT_BASE_URL}/auth/callback`,
      });

      const { sessionId, authUrl } = response.data;

      res.render("link-auth", {
        title: "Authenticate with eID",
        sessionId,
        authUrl,
      });
    } catch (error) {
      console.error("Error showing link page:", error);
      res.status(500).render("error", {
        message: "Failed to generate authentication link",
      });
    }
  },

  // Authentication callback handling
  handleAuthCallback: (req: Request, res: Response) => {
    const { idToken } = req.query;

    if (!idToken) {
      return res.status(400).render("error", {
        message: "No ID token provided",
      });
    }

    // Redirect to profile page after successful authentication
    res.redirect(`/profile?token=${idToken}`);
  },

  // Profile page
  showProfilePage: async (req: Request, res: Response) => {
    try {
      const { token } = req.query;

      if (!token || typeof token !== "string") {
        return res.status(400).render("error", {
          message: "No token provided",
        });
      }

      // Token verification request to verification server
      const response = await axios.post(`${VERIFICATION_SERVER_URL}/auth/verify`, {
        token,
      });

      if (!response.data.verified) {
        return res.status(401).render("error", {
          message: "Invalid token",
        });
      }

      // Display user information
      res.render("profile", {
        title: "User Profile",
        userInfo: response.data.userInfo,
      });
    } catch (error) {
      console.error("Error showing profile page:", error);
      res.status(500).render("error", {
        message: "Failed to fetch user profile",
      });
    }
  },
};

export default homeController;

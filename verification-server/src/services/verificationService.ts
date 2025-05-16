// src/services/verificationService.ts
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import jwt from "jsonwebtoken";

// Environment variables
const MOCK_EID_API_URL = process.env.MOCK_EID_API_URL || "http://localhost:3002/api";
const JWT_SECRET = process.env.JWT_SECRET || "verification-server-secret";
const TOKEN_EXPIRY = "1h";

// Session information interface
interface Session {
  id: string;
  eidSessionId: string;
  callbackUrl: string;
  authMethod: "qr" | "link";
  createdAt: Date;
}

// In-memory session storage (in real implementation, a database would be used)
const sessions: Record<string, Session> = {};

const verificationService = {
  // QR code session creation (cross-device)
  createQRCodeSession: async (callbackUrl: string) => {
    try {
      // Verification server callback URL
      const verificationCallbackUrl = `${process.env.VERIFICATION_SERVER_URL || "http://localhost:3001"}/api/auth/callback`;

      // Session initialization request to eID API
      const response = await axios.post(`${MOCK_EID_API_URL}/auth/initialize`, {
        redirectUrl: verificationCallbackUrl,
      });

      const { sessionId: eidSessionId } = response.data;
      const sessionId = uuidv4();

      // Save session information
      sessions[sessionId] = {
        id: sessionId,
        eidSessionId,
        callbackUrl,
        authMethod: "qr",
        createdAt: new Date(),
      };

      // Information to be included in QR code
      // In a real implementation, this URL could be a deep link that opens the mobile eID app
      const authUrl = `virtualeid://authenticate?sessionId=${eidSessionId}`;

      return {
        sessionId,
        qrCodeData: authUrl,
        expiresIn: 300, // 5 minutes
      };
    } catch (error) {
      console.error("Error creating QR code session:", error);
      throw new Error("Failed to create QR code session");
    }
  },

  // Authentication link session creation (same-device)
  createAuthLinkSession: async (callbackUrl: string) => {
    try {
      // Verification server callback URL
      const verificationCallbackUrl = `${process.env.VERIFICATION_SERVER_URL || "http://localhost:3001"}/api/auth/callback`;

      // Session initialization request to eID API
      const response = await axios.post(`${MOCK_EID_API_URL}/auth/initialize`, {
        redirectUrl: verificationCallbackUrl,
      });

      const { sessionId: eidSessionId } = response.data;
      const sessionId = uuidv4();

      // Save session information
      sessions[sessionId] = {
        id: sessionId,
        eidSessionId,
        callbackUrl,
        authMethod: "link",
        createdAt: new Date(),
      };

      // Authentication link URL
      // In a real implementation, this URL could be a deep link that opens the mobile eID app
      const authUrl = `virtualeid://authenticate?sessionId=${eidSessionId}`;

      return {
        sessionId,
        authUrl,
        expiresIn: 300, // 5 minutes
      };
    } catch (error) {
      console.error("Error creating auth link session:", error);
      throw new Error("Failed to create authentication link session");
    }
  },

  // Check session status
  checkSessionStatus: async (sessionId: string) => {
    try {
      const session = sessions[sessionId];

      if (!session) {
        throw new Error("Session not found");
      }

      // Status check request to eID API
      const response = await axios.get(`${MOCK_EID_API_URL}/auth/status/${session.eidSessionId}`);

      return {
        status: response.data.status,
        sessionId,
      };
    } catch (error) {
      console.error("Error checking session status:", error);
      throw new Error("Failed to check session status");
    }
  },

  // Process authentication callback
  processAuthCallback: async (sessionId: string) => {
    try {
      const session = sessions[sessionId];

      if (!session) {
        throw new Error("Session not found");
      }

      // Status check request to eID API
      const response = await axios.get(`${MOCK_EID_API_URL}/auth/status/${session.eidSessionId}`);

      // Check if authentication is completed
      if (response.data.status !== "completed" || !response.data.token) {
        throw new Error("Authentication not completed");
      }

      // Verify eID token
      const verifyResponse = await axios.post(`${MOCK_EID_API_URL}/auth/verify`, {
        token: response.data.token,
      });

      if (!verifyResponse.data.verified) {
        throw new Error("Token verification failed");
      }

      // Generate new idToken from verification server
      const idToken = jwt.sign(
        {
          sub: verifyResponse.data.userInfo.id,
          name: verifyResponse.data.userInfo.name,
          nationalId: verifyResponse.data.userInfo.nationalId,
          dateOfBirth: verifyResponse.data.userInfo.dateOfBirth,
          nationality: verifyResponse.data.userInfo.nationality,
          iat: Math.floor(Date.now() / 1000),
        },
        JWT_SECRET,
        { expiresIn: TOKEN_EXPIRY }
      );

      return {
        status: "success",
        redirectUrl: session.callbackUrl,
        idToken,
      };
    } catch (error) {
      console.error("Error processing auth callback:", error);
      throw new Error("Failed to process authentication callback");
    }
  },

  // Verify idToken
  verifyIdToken: async (token: string) => {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as jwt.JwtPayload;

      // Return user information if token is valid
      return {
        verified: true,
        userInfo: {
          id: decoded.sub,
          name: decoded.name,
          nationalId: decoded.nationalId,
          dateOfBirth: decoded.dateOfBirth,
          nationality: decoded.nationality,
        },
      };
    } catch (error) {
      console.error("Error verifying ID token:", error);
      return {
        verified: false,
        error: "Invalid token",
      };
    }
  },
};

export default verificationService;

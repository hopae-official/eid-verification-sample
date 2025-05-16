// src/services/authService.ts
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import users, { User } from "../data/users";

// Interface for storing session state
interface Session {
  id: string;
  status: "pending" | "completed" | "failed";
  redirectUrl: string;
  userId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// In-memory session storage (in real implementation, a database would be used)
const sessions: Record<string, Session> = {};

const JWT_SECRET = process.env.JWT_SECRET || "my-virtual-eid-secret-key";
const TOKEN_EXPIRY = "1h";

const authService = {
  // Create a new authentication session
  createSession: async (redirectUrl: string): Promise<{ sessionId: string }> => {
    const sessionId = uuidv4();

    sessions[sessionId] = {
      id: sessionId,
      status: "pending",
      redirectUrl,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return { sessionId };
  },

  // Check session status
  getSessionStatus: async (sessionId: string): Promise<{ status: string; token?: string }> => {
    const session = sessions[sessionId];

    if (!session) {
      throw new Error("Session not found");
    }

    // For completed sessions, generate an ID token
    if (session.status === "completed" && session.userId) {
      const user = users.find((u) => u.id === session.userId);
      if (user) {
        const token = jwt.sign(
          {
            sub: user.id,
            name: user.name,
            nationalId: user.nationalId,
            iat: Math.floor(Date.now() / 1000),
          },
          JWT_SECRET,
          { expiresIn: TOKEN_EXPIRY }
        );

        return { status: session.status, token };
      }
    }

    return { status: session.status };
  },

  // User authentication
  authenticateUser: async (sessionId: string, userId: string, userCredentials: any) => {
    const session = sessions[sessionId];

    if (!session) {
      throw new Error("Session not found");
    }

    const user = users.find((u) => u.id === userId);

    if (!user) {
      session.status = "failed";
      session.updatedAt = new Date();
      throw new Error("User not found");
    }

    // In real implementation, credentials would be verified here
    // In this demo, we simply check if the user exists

    session.status = "completed";
    session.userId = userId;
    session.updatedAt = new Date();

    // Return the redirect URL on success
    return {
      status: "success",
      redirectUrl: `${session.redirectUrl}?sessionId=${sessionId}`,
    };
  },

  // Token verification
  verifyToken: async (token: string) => {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as jwt.JwtPayload;

      // Retrieve user information
      const user = users.find((u) => u.id === decoded.sub);

      if (!user) {
        throw new Error("User not found");
      }

      // Return public user information
      return {
        verified: true,
        userInfo: {
          id: user.id,
          name: user.name,
          nationalId: user.nationalId,
          dateOfBirth: user.dateOfBirth,
          nationality: user.nationality,
        },
      };
    } catch (error) {
      return {
        verified: false,
        error: "Invalid token",
      };
    }
  },
};

export default authService;

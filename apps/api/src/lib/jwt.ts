import jwt from "jsonwebtoken";

import env from "@/env";

export interface TokenPayload {
  userId: string;
  sessionId: string;
}

const TOKEN_EXPIRATION = "7d"; // 7 days

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: TOKEN_EXPIRATION,
  });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
    return payload;
  }
  catch {
    return null;
  }
}

export function getTokenExpiration(): Date {
  // Returns expiration date 7 days from now
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  return expiresAt;
}

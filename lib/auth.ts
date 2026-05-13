import { SignJWT } from "jose/jwt/sign";
import { jwtVerify } from "jose/jwt/verify";
import { NextRequest } from "next/server";

export const AUTH_COOKIE = "ship2aruba_token";

export type JwtRole = "admin" | "client";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: JwtRole;
};

const secret = new TextEncoder().encode(process.env.JWT_SECRET || "ship2aruba-dev-secret-change-me");

export async function signAuthToken(user: AuthUser) {
  return new SignJWT(user)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifyAuthToken(token?: string): Promise<AuthUser | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret);
    if (
      typeof payload.id !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.email !== "string" ||
      (payload.role !== "admin" && payload.role !== "client")
    ) {
      return null;
    }

    return {
      id: payload.id,
      name: payload.name,
      email: payload.email,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export async function getAuthUserFromRequest(request: NextRequest) {
  return verifyAuthToken(request.cookies.get(AUTH_COOKIE)?.value);
}

export async function requireRole(request: NextRequest, role: JwtRole) {
  const user = await getAuthUserFromRequest(request);
  if (!user || user.role !== role) return null;
  return user;
}

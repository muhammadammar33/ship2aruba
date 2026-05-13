import { Role } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE, JwtRole, signAuthToken } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const roleMap: Record<JwtRole, Role> = {
  admin: Role.ADMIN,
  client: Role.CLIENT,
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const role = body.role === "admin" ? "admin" : "client";
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: {
        email,
        role: roleMap[role],
      },
    });

    if (!user || !verifyPassword(password, user.password)) {
      return NextResponse.json({ error: "Invalid credentials for this portal." }, { status: 401 });
    }

    const token = await signAuthToken({
      id: user.id,
      name: user.name,
      email: user.email,
      role,
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role,
      },
    });

    response.cookies.set(AUTH_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Login failed", error);
    return NextResponse.json(
      { error: "Login failed. Check the server environment and database connection." },
      { status: 500 },
    );
  }
}

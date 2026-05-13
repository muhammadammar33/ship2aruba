import { NextRequest, NextResponse } from "next/server";
import { getAuthUserFromRequest } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const user = await getAuthUserFromRequest(request);

  if (pathname === "/admin/login" || pathname === "/client/login") {
    if (!user) return NextResponse.next();
    return NextResponse.redirect(new URL(user.role === "admin" ? "/admin/dashboard" : "/client/dashboard", request.url));
  }

  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (user?.role === "admin") return NextResponse.next();
    return deny(request, user, "/admin/login");
  }

  if (pathname.startsWith("/client") || pathname.startsWith("/api/client")) {
    if (user?.role === "client") return NextResponse.next();
    return deny(request, user, "/client/login");
  }

  return NextResponse.next();
}

function deny(
  request: NextRequest,
  user: Awaited<ReturnType<typeof getAuthUserFromRequest>>,
  loginPath: string,
) {
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user) {
    return NextResponse.redirect(new URL(user.role === "admin" ? "/admin/dashboard" : "/client/dashboard", request.url));
  }

  return NextResponse.redirect(new URL(loginPath, request.url));
}

export const config = {
  matcher: ["/admin/:path*", "/client/:path*", "/api/admin/:path*", "/api/client/:path*"],
};

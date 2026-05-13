import { Role } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializePackage, serializeShipRequest } from "@/lib/serializers";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const user = await requireRole(request, "admin");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [clients, packages, shipRequests] = await Promise.all([
    prisma.user.findMany({
      where: { role: Role.CLIENT },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    }),
    prisma.package.findMany({
      include: {
        client: { select: { name: true } },
        invoice: true,
        history: { orderBy: { createdAt: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.shipRequest.findMany({
      include: {
        client: { select: { name: true } },
        packages: { select: { id: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({
    clients,
    packages: packages.map(serializePackage),
    shipRequests: shipRequests.map(serializeShipRequest),
  });
}

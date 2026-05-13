import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializePackage, serializeShipRequest } from "@/lib/serializers";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const user = await requireRole(request, "client");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [packages, shipRequests] = await Promise.all([
    prisma.package.findMany({
      where: { clientId: user.id },
      include: {
        client: { select: { name: true } },
        invoice: true,
        history: { orderBy: { createdAt: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.shipRequest.findMany({
      where: { clientId: user.id },
      include: {
        client: { select: { name: true } },
        packages: { select: { id: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({
    packages: packages.map(serializePackage),
    shipRequests: shipRequests.map(serializeShipRequest),
  });
}

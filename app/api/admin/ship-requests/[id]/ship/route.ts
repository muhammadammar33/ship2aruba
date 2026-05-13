import { PackageStatus, ShipRequestStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireRole(request, "admin");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const shipRequest = await prisma.shipRequest.findUnique({
    where: { id: params.id },
    include: { packages: { select: { id: true } } },
  });

  if (!shipRequest) {
    return NextResponse.json({ error: "Shipment request not found." }, { status: 404 });
  }

  if (shipRequest.status === ShipRequestStatus.SHIPPED) {
    return NextResponse.json({ ok: true });
  }

  await prisma.$transaction([
    prisma.shipRequest.update({
      where: { id: params.id },
      data: { status: ShipRequestStatus.SHIPPED },
    }),
    prisma.package.updateMany({
      where: { shipRequestId: params.id },
      data: { status: PackageStatus.SHIPPED },
    }),
    ...shipRequest.packages.map((pkg) =>
      prisma.statusHistory.create({
        data: {
          packageId: pkg.id,
          label: "Admin marked package shipped",
        },
      }),
    ),
  ]);

  return NextResponse.json({ ok: true });
}

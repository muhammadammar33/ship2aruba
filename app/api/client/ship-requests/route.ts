import { PackageStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const user = await requireRole(request, "client");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const deliveryPreference = String(body.deliveryPreference || "Aruba pickup counter").trim();

  const approvedPackages = await prisma.package.findMany({
    where: { clientId: user.id, status: PackageStatus.APPROVED },
    select: { id: true },
  });

  if (approvedPackages.length === 0) {
    return NextResponse.json({ error: "No approved packages are ready to ship." }, { status: 409 });
  }

  const requestId = `REQ-${Math.floor(1000 + Math.random() * 8999)}`;
  const packageIds = approvedPackages.map((pkg) => pkg.id);

  await prisma.$transaction([
    prisma.shipRequest.create({
      data: {
        id: requestId,
        clientId: user.id,
        deliveryPreference,
        packages: {
          connect: packageIds.map((id) => ({ id })),
        },
      },
    }),
    prisma.package.updateMany({
      where: { id: { in: packageIds } },
      data: { status: PackageStatus.SHIPMENT_REQUESTED, shipRequestId: requestId },
    }),
    ...packageIds.map((packageId) =>
      prisma.statusHistory.create({
        data: {
          packageId,
          label: "Client requested shipment to Aruba",
        },
      }),
    ),
  ]);

  return NextResponse.json({ ok: true, id: requestId }, { status: 201 });
}

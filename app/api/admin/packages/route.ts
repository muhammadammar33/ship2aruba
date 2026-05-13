import { PackageStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializePackage } from "@/lib/serializers";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const user = await requireRole(request, "admin");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const trackingNumber = String(body.trackingNumber || "").trim();
  const contents = String(body.contents || "").trim();
  const weight = String(body.weight || "").trim();
  const dimensions = String(body.dimensions || "").trim();
  const clientId = String(body.clientId || "").trim();
  const arrivedAt = body.arrivedAt ? new Date(body.arrivedAt) : new Date();

  if (!trackingNumber || !contents || !weight || !dimensions || !clientId) {
    return NextResponse.json({ error: "All package fields are required." }, { status: 400 });
  }

  try {
    const created = await prisma.package.create({
      data: {
        trackingNumber,
        contents,
        weight,
        dimensions,
        clientId,
        arrivedAt,
        status: PackageStatus.READY_FOR_INVOICE,
        history: {
          create: [
            { label: "Package uploaded by admin" },
            { label: "Assigned to client portal for invoice upload" },
          ],
        },
      },
      include: {
        client: { select: { name: true } },
        invoice: true,
        history: { orderBy: { createdAt: "asc" } },
      },
    });

    return NextResponse.json({ package: serializePackage(created) }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Could not create package. Check that tracking number is unique." },
      { status: 400 },
    );
  }
}

import { PackageStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireRole(request, "admin");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const action = body.action === "approve" ? "approve" : "reject";

  const pkg = await prisma.package.findUnique({
    where: { id: params.id },
    include: { invoice: true },
  });

  if (!pkg) {
    return NextResponse.json({ error: "Package not found." }, { status: 404 });
  }

  if (pkg.status !== PackageStatus.PENDING_REVIEW || !pkg.invoice) {
    return NextResponse.json(
      { error: "Only packages with a pending invoice can be reviewed." },
      { status: 409 },
    );
  }

  await prisma.package.update({
    where: { id: params.id },
    data: {
      status: action === "approve" ? PackageStatus.APPROVED : PackageStatus.NEEDS_INVOICE,
      adminNote:
        action === "approve"
          ? "Invoice approved for shipment."
          : "Please upload a clearer invoice showing item value.",
      history: {
        create: {
          label: action === "approve" ? "Invoice approved by admin" : "Admin requested another invoice",
        },
      },
    },
  });

  return NextResponse.json({ ok: true });
}

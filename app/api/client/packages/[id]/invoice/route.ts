import { PackageStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { uploadInvoiceToCloudinary } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const user = await requireRole(request, "client");
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await request.formData();
  const file = formData.get("invoice");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Invoice file is required." }, { status: 400 });
  }

  const pkg = await prisma.package.findUnique({ where: { id: params.id } });
  if (!pkg || pkg.clientId !== user.id) {
    return NextResponse.json({ error: "Package not found." }, { status: 404 });
  }

  if (pkg.status !== PackageStatus.READY_FOR_INVOICE && pkg.status !== PackageStatus.NEEDS_INVOICE) {
    return NextResponse.json(
      { error: "Invoice can only be uploaded when the package needs an invoice." },
      { status: 409 },
    );
  }

  try {
    const upload = await uploadInvoiceToCloudinary(file, params.id);

    await prisma.package.update({
      where: { id: params.id },
      data: {
        status: PackageStatus.PENDING_REVIEW,
        adminNote: null,
        invoice: {
          upsert: {
            create: {
              fileName: file.name,
              url: upload.secure_url,
              publicId: upload.public_id,
              resourceType: upload.resource_type,
            },
            update: {
              fileName: file.name,
              url: upload.secure_url,
              publicId: upload.public_id,
              resourceType: upload.resource_type,
              uploadedAt: new Date(),
            },
          },
        },
        history: {
          create: { label: `Client uploaded invoice ${file.name}` },
        },
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Invoice upload failed. Check Cloudinary settings.",
      },
      { status: 500 },
    );
  }
}

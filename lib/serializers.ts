import { PackageStatus as DbPackageStatus, ShipRequestStatus } from "@prisma/client";
import type { PackageRecord, PackageStatus, ShipRequest } from "@/lib/ship-data";

type DbPackage = {
  id: string;
  trackingNumber: string;
  clientId: string;
  client: { name: string };
  contents: string;
  weight: string;
  dimensions: string;
  arrivedAt: Date;
  status: DbPackageStatus;
  adminNote: string | null;
  shipRequestId: string | null;
  invoice: { fileName: string; url: string; uploadedAt: Date } | null;
  history: Array<{ label: string; createdAt: Date }>;
};

type DbShipRequest = {
  id: string;
  clientId: string;
  client: { name: string };
  packages: Array<{ id: string }>;
  deliveryPreference: string;
  status: ShipRequestStatus;
  createdAt: Date;
};

const statusMap: Record<DbPackageStatus, PackageStatus> = {
  READY_FOR_INVOICE: "ready_for_invoice",
  PENDING_REVIEW: "pending_review",
  NEEDS_INVOICE: "needs_invoice",
  APPROVED: "approved",
  SHIPMENT_REQUESTED: "shipment_requested",
  SHIPPED: "shipped",
};

export function serializePackage(pkg: DbPackage): PackageRecord {
  return {
    id: pkg.id,
    trackingNumber: pkg.trackingNumber,
    clientId: pkg.clientId,
    clientName: pkg.client.name,
    contents: pkg.contents,
    weight: pkg.weight,
    dimensions: pkg.dimensions,
    arrivedAt: pkg.arrivedAt.toISOString().slice(0, 10),
    status: statusMap[pkg.status],
    adminNote: pkg.adminNote,
    shipRequestId: pkg.shipRequestId,
    invoice: pkg.invoice
      ? {
          fileName: pkg.invoice.fileName,
          url: pkg.invoice.url,
          uploadedAt: formatDate(pkg.invoice.uploadedAt),
        }
      : null,
    history: pkg.history.map((item) => ({
      label: item.label,
      at: formatDate(item.createdAt),
    })),
  };
}

export function serializeShipRequest(request: DbShipRequest): ShipRequest {
  return {
    id: request.id,
    clientId: request.clientId,
    clientName: request.client.name,
    packageIds: request.packages.map((pkg) => pkg.id),
    deliveryPreference: request.deliveryPreference,
    status: request.status === "OPEN" ? "open" : "shipped",
    requestedAt: formatDate(request.createdAt),
  };
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

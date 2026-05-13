"use client";

export type Role = "admin" | "client";

export type User = {
  id: string;
  role: Role;
  name: string;
  email: string;
};

export type PackageStatus =
  | "ready_for_invoice"
  | "pending_review"
  | "needs_invoice"
  | "approved"
  | "shipment_requested"
  | "shipped";

export type PackageRecord = {
  id: string;
  trackingNumber: string;
  clientId: string;
  clientName: string;
  contents: string;
  weight: string;
  dimensions: string;
  arrivedAt: string;
  status: PackageStatus;
  invoice?: {
    fileName: string;
    url: string;
    uploadedAt: string;
  } | null;
  adminNote?: string | null;
  shipRequestId?: string | null;
  history: Array<{ label: string; at: string }>;
};

export type ShipRequest = {
  id: string;
  packageIds: string[];
  clientId: string;
  clientName: string;
  requestedAt: string;
  deliveryPreference: string;
  status: "open" | "shipped";
};

export type ShipState = {
  clients?: Array<Pick<User, "id" | "name" | "email">>;
  packages: PackageRecord[];
  shipRequests: ShipRequest[];
};

export const statusMeta: Record<PackageStatus, { label: string; tone: string; helper: string }> = {
  ready_for_invoice: {
    label: "Invoice needed",
    tone: "bg-sun/20 text-[#775000] ring-sun/40",
    helper: "Client can upload an invoice.",
  },
  pending_review: {
    label: "Pending review",
    tone: "bg-flame/12 text-flame ring-flame/25",
    helper: "Admin needs to review the uploaded invoice.",
  },
  needs_invoice: {
    label: "Needs another invoice",
    tone: "bg-red-50 text-red-700 ring-red-200",
    helper: "Client should replace the invoice.",
  },
  approved: {
    label: "Approved",
    tone: "bg-reef/12 text-harbor ring-reef/25",
    helper: "Client can create a ship request.",
  },
  shipment_requested: {
    label: "Shipment requested",
    tone: "bg-blue-50 text-blue-700 ring-blue-200",
    helper: "Admin can process the shipment.",
  },
  shipped: {
    label: "Shipped",
    tone: "bg-ink text-white ring-ink",
    helper: "Package is on its way to Aruba.",
  },
};

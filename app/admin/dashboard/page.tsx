"use client";

import {
  Check,
  Clock3,
  ExternalLink,
  FileWarning,
  Loader2,
  PackageCheck,
  PackagePlus,
  Send,
  Truck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { PortalShell } from "@/components/portal-shell";
import { StatusPill } from "@/components/status-pill";
import { ShipState, statusMeta } from "@/lib/ship-data";

const emptyState: ShipState = { clients: [], packages: [], shipRequests: [] };

export default function AdminDashboardPage() {
  const router = useRouter();
  const [state, setState] = useState<ShipState>(emptyState);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    trackingNumber: "",
    clientId: "client-1",
    contents: "",
    weight: "",
    dimensions: "",
    arrivedAt: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    loadData();
  }, [router]);

  async function loadData() {
    setLoading(true);
    const response = await fetch("/api/admin/overview", { cache: "no-store" });
    if (response.status === 401) {
      router.push("/admin/login");
      return;
    }
    const data = await response.json();
    setState(data);
    setLoading(false);
  }

  const stats = useMemo(
    () => [
      { label: "Total packages", value: state.packages.length, icon: PackageCheck },
      {
        label: "Invoices to review",
        value: state.packages.filter((pkg) => pkg.status === "pending_review").length,
        icon: Clock3,
      },
      {
        label: "Open ship requests",
        value: state.shipRequests.filter((request) => request.status === "open").length,
        icon: Send,
      },
      {
        label: "Shipped",
        value: state.packages.filter((pkg) => pkg.status === "shipped").length,
        icon: Truck,
      },
    ],
    [state],
  );

  async function createPackage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("create-package");
    setError("");

    const response = await fetch("/api/admin/packages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Could not create package.");
    } else {
      setForm((current) => ({
        ...current,
        trackingNumber: "",
        contents: "",
        weight: "",
        dimensions: "",
      }));
      await loadData();
    }

    setBusy("");
  }

  async function updatePackage(id: string, action: "approve" | "reject") {
    setBusy(`${action}-${id}`);
    await fetch(`/api/admin/packages/${id}/invoice`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    await loadData();
    setBusy("");
  }

  async function markShipped(requestId: string) {
    setBusy(`ship-${requestId}`);
    await fetch(`/api/admin/ship-requests/${requestId}/ship`, { method: "PATCH" });
    await loadData();
    setBusy("");
  }

  return (
    <PortalShell role="Admin" name="Ammar Admin">
      <section className="mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.18em] text-flame">Admin console</p>
          <h1 className="mt-2 text-4xl font-black text-ink">Package operations control</h1>
          <p className="mt-3 max-w-2xl text-ink/64">
            Add packages, review Cloudinary invoices, and process shipment requests.
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-line bg-white p-5 shadow-sm">
            <stat.icon className="text-harbor" size={22} />
            <p className="mt-5 text-3xl font-black">{stat.value}</p>
            <p className="mt-1 text-sm font-bold text-ink/58">{stat.label}</p>
          </div>
        ))}
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <form onSubmit={createPackage} className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <div className="mb-5 flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-md bg-harbor text-white">
              <PackagePlus size={20} />
            </div>
            <div>
              <h2 className="text-xl font-black">Upload new package</h2>
              <p className="text-sm text-ink/60">Assign it to a client for invoice upload.</p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Tracking number" value={form.trackingNumber} onChange={(value) => setForm({ ...form, trackingNumber: value })} />
            <label className="block">
              <span className="text-sm font-black">Client</span>
              <select
                className="focus-ring mt-2 w-full rounded-md border border-line px-3 py-3"
                value={form.clientId}
                onChange={(event) => setForm({ ...form, clientId: event.target.value })}
              >
                {state.clients?.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
            </label>
            <Field label="Contents" value={form.contents} onChange={(value) => setForm({ ...form, contents: value })} />
            <Field label="Weight" value={form.weight} onChange={(value) => setForm({ ...form, weight: value })} />
            <Field label="Dimensions" value={form.dimensions} onChange={(value) => setForm({ ...form, dimensions: value })} />
            <Field label="Arrived date" type="date" value={form.arrivedAt} onChange={(value) => setForm({ ...form, arrivedAt: value })} />
          </div>
          {error ? <p className="mt-4 rounded-md bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</p> : null}
          <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-harbor px-4 py-3 font-black text-white transition hover:bg-reef">
            {busy === "create-package" ? <Loader2 className="animate-spin" size={18} /> : <PackagePlus size={18} />}
            Add package
          </button>
        </form>

        <div className="rounded-lg border border-line bg-white shadow-soft">
          <div className="border-b border-line p-5">
            <h2 className="text-xl font-black">Invoice review queue</h2>
            <p className="mt-1 text-sm text-ink/60">Open invoice files from Cloudinary before approval.</p>
          </div>
          <div className="divide-y divide-line">
            {loading ? (
              <div className="p-6 text-sm font-bold text-ink/60">Loading packages...</div>
            ) : (
              state.packages.map((pkg) => (
                <article key={pkg.id} className="p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-black">{pkg.trackingNumber}</h3>
                        <StatusPill status={pkg.status} />
                      </div>
                      <p className="mt-2 text-sm text-ink/62">
                        {pkg.clientName} - {pkg.contents} - {pkg.weight} - {pkg.dimensions}
                      </p>
                      <p className="mt-3 text-sm font-bold text-ink/70">{statusMeta[pkg.status].helper}</p>
                      {pkg.invoice ? (
                        <a
                          href={pkg.invoice.url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex items-center gap-2 rounded-md bg-mist px-3 py-2 text-sm font-black text-harbor transition hover:bg-line"
                        >
                          View invoice: {pkg.invoice.fileName} <ExternalLink size={15} />
                        </a>
                      ) : null}
                      {pkg.adminNote ? <p className="mt-2 text-sm text-flame">{pkg.adminNote}</p> : null}
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        title="Approve invoice"
                        disabled={pkg.status !== "pending_review" || Boolean(busy)}
                        onClick={() => updatePackage(pkg.id, "approve")}
                        className="grid h-10 w-10 place-items-center rounded-md bg-harbor text-white transition enabled:hover:bg-reef disabled:cursor-not-allowed disabled:bg-line disabled:text-ink/35"
                      >
                        <Check size={18} />
                      </button>
                      <button
                        title="Request another invoice"
                        disabled={pkg.status !== "pending_review" || Boolean(busy)}
                        onClick={() => updatePackage(pkg.id, "reject")}
                        className="grid h-10 w-10 place-items-center rounded-md bg-flame text-white transition enabled:hover:bg-[#d94d14] disabled:cursor-not-allowed disabled:bg-line disabled:text-ink/35"
                      >
                        <FileWarning size={18} />
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-lg border border-line bg-white shadow-soft">
        <div className="border-b border-line p-5">
          <h2 className="text-xl font-black">Shipment requests</h2>
          <p className="mt-1 text-sm text-ink/60">Requests appear here after client submission.</p>
        </div>
        <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
          {state.shipRequests.length === 0 ? (
            <div className="rounded-md bg-mist p-5 text-sm font-bold text-ink/60">No shipment requests yet.</div>
          ) : (
            state.shipRequests.map((request) => (
              <article key={request.id} className="rounded-md border border-line p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-black">{request.id}</p>
                    <p className="mt-1 text-sm text-ink/60">
                      {request.clientName} - {request.deliveryPreference}
                    </p>
                    <p className="mt-2 text-sm font-bold text-harbor">
                      {request.packageIds.length} package selected
                    </p>
                  </div>
                  <span className="rounded-md bg-mist px-2.5 py-1 text-xs font-black text-ink/70">
                    {request.status}
                  </span>
                </div>
                <button
                  disabled={request.status === "shipped" || Boolean(busy)}
                  onClick={() => markShipped(request.id)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-ink px-4 py-3 font-black text-white transition enabled:hover:bg-harbor disabled:cursor-not-allowed disabled:bg-line disabled:text-ink/35"
                >
                  <Truck size={18} /> Mark shipped
                </button>
              </article>
            ))
          )}
        </div>
      </section>
    </PortalShell>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-black">{label}</span>
      <input
        className="focus-ring mt-2 w-full rounded-md border border-line px-3 py-3"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        type={type}
      />
    </label>
  );
}

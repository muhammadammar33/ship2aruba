"use client";

import { ExternalLink, FileUp, Loader2, PackageOpen, Send, Truck } from "lucide-react";
import { useRouter } from "next/navigation";
import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { PortalShell } from "@/components/portal-shell";
import { StatusPill } from "@/components/status-pill";
import { ShipState, statusMeta } from "@/lib/ship-data";

export default function ClientDashboardPage() {
  const router = useRouter();
  const [state, setState] = useState<ShipState>({ packages: [], shipRequests: [] });
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadData();
  }, [router]);

  async function loadData() {
    const response = await fetch("/api/client/overview", { cache: "no-store" });
    if (response.status === 401) {
      router.push("/client/login");
      return;
    }
    const data = await response.json();
    setState(data);
  }

  const myPackages = state.packages;
  const approvedPackages = myPackages.filter((pkg) => pkg.status === "approved");
  const latestRequest = state.shipRequests[0];

  const stats = useMemo(
    () => [
      { label: "My packages", value: myPackages.length, icon: PackageOpen },
      {
        label: "Needs invoice",
        value: myPackages.filter((pkg) => pkg.status === "ready_for_invoice" || pkg.status === "needs_invoice").length,
        icon: FileUp,
      },
      { label: "Ready to ship", value: approvedPackages.length, icon: Send },
      { label: "Shipped", value: myPackages.filter((pkg) => pkg.status === "shipped").length, icon: Truck },
    ],
    [approvedPackages.length, myPackages],
  );

  async function uploadInvoice(packageId: string, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(`upload-${packageId}`);
    setMessage("");

    const formData = new FormData();
    formData.append("invoice", file);

    const response = await fetch(`/api/client/packages/${packageId}/invoice`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const data = await response.json();
      setMessage(data.error || "Invoice upload failed.");
    } else {
      await loadData();
    }

    setBusy("");
    event.target.value = "";
  }

  async function requestShipment() {
    setBusy("request-shipment");
    setMessage("");

    const response = await fetch("/api/client/ship-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deliveryPreference: "Aruba pickup counter" }),
    });

    if (!response.ok) {
      const data = await response.json();
      setMessage(data.error || "Shipment request failed.");
    } else {
      await loadData();
    }

    setBusy("");
  }

  return (
    <PortalShell role="Client" name="Mila Croes">
      <section className="mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.18em] text-flame">Client portal</p>
          <h1 className="mt-2 text-4xl font-black text-ink">My package dashboard</h1>
          <p className="mt-3 max-w-2xl text-ink/64">
            Upload invoices to Cloudinary, wait for admin approval, then request shipment to Aruba.
          </p>
        </div>
        <button
          disabled={approvedPackages.length === 0 || Boolean(busy)}
          onClick={requestShipment}
          className="flex items-center justify-center gap-2 rounded-md bg-flame px-5 py-4 font-black text-white shadow-soft transition enabled:hover:bg-[#d94d14] disabled:cursor-not-allowed disabled:bg-line disabled:text-ink/35"
        >
          {busy === "request-shipment" ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
          Request shipment
        </button>
      </section>

      {message ? <p className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{message}</p> : null}

      <section className="grid gap-4 md:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-line bg-white p-5 shadow-sm">
            <stat.icon className="text-harbor" size={22} />
            <p className="mt-5 text-3xl font-black">{stat.value}</p>
            <p className="mt-1 text-sm font-bold text-ink/58">{stat.label}</p>
          </div>
        ))}
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="rounded-lg border border-line bg-white shadow-soft">
          <div className="border-b border-line p-5">
            <h2 className="text-xl font-black">Assigned packages</h2>
            <p className="mt-1 text-sm text-ink/60">Only packages assigned to your account are visible here.</p>
          </div>
          <div className="divide-y divide-line">
            {myPackages.map((pkg) => (
              <article key={pkg.id} className="p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-black">{pkg.trackingNumber}</h3>
                      <StatusPill status={pkg.status} />
                    </div>
                    <p className="mt-2 text-sm text-ink/62">
                      {pkg.contents} - {pkg.weight} - {pkg.dimensions} - Arrived {pkg.arrivedAt}
                    </p>
                    <p className="mt-3 text-sm font-bold text-ink/70">{statusMeta[pkg.status].helper}</p>
                    {pkg.invoice ? (
                      <a
                        href={pkg.invoice.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-flex items-center gap-2 rounded-md bg-mist px-3 py-2 text-sm font-black text-harbor transition hover:bg-line"
                      >
                        Uploaded invoice: {pkg.invoice.fileName} <ExternalLink size={15} />
                      </a>
                    ) : null}
                    {pkg.adminNote ? <p className="mt-2 text-sm text-flame">{pkg.adminNote}</p> : null}
                  </div>
                  <label
                    title="Upload invoice"
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-md text-white ${
                      pkg.status === "ready_for_invoice" || pkg.status === "needs_invoice"
                        ? "cursor-pointer bg-harbor hover:bg-reef"
                        : "cursor-not-allowed bg-line text-ink/35"
                    }`}
                  >
                    {busy === `upload-${pkg.id}` ? <Loader2 className="animate-spin" size={18} /> : <FileUp size={18} />}
                    <input
                      type="file"
                      accept=".pdf,image/*"
                      className="hidden"
                      disabled={pkg.status !== "ready_for_invoice" && pkg.status !== "needs_invoice"}
                      onChange={(event) => uploadInvoice(pkg.id, event)}
                    />
                  </label>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
            <h2 className="text-xl font-black">Shipment status</h2>
            {latestRequest ? (
              <div className="mt-4 rounded-md bg-mist p-4">
                <p className="font-black">{latestRequest.id}</p>
                <p className="mt-1 text-sm text-ink/60">{latestRequest.deliveryPreference}</p>
                <p className="mt-3 text-sm font-bold text-harbor">Status: {latestRequest.status}</p>
              </div>
            ) : (
              <p className="mt-4 rounded-md bg-mist p-4 text-sm font-bold text-ink/60">
                Approved packages can be submitted as a shipment request.
              </p>
            )}
          </div>

          <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
            <h2 className="text-xl font-black">Package history</h2>
            <div className="mt-5 space-y-4">
              {myPackages[0]?.history.map((item) => (
                <div key={`${item.label}-${item.at}`} className="flex gap-3">
                  <div className="mt-1 h-2.5 w-2.5 rounded-full bg-flame" />
                  <div>
                    <p className="text-sm font-black">{item.label}</p>
                    <p className="mt-1 text-xs text-ink/52">{item.at}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </PortalShell>
  );
}

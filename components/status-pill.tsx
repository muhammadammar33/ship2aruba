import { PackageStatus, statusMeta } from "@/lib/ship-data";

export function StatusPill({ status }: { status: PackageStatus }) {
  const meta = statusMeta[status];

  return (
    <span className={`inline-flex rounded-md px-2.5 py-1 text-xs font-black ring-1 ${meta.tone}`}>
      {meta.label}
    </span>
  );
}

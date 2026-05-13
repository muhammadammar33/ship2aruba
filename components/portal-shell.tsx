"use client";

import { Boxes, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { ReactNode } from "react";

type PortalShellProps = {
  role: "Admin" | "Client";
  name: string;
  children: ReactNode;
};

export function PortalShell({ role, name, children }: PortalShellProps) {
  const router = useRouter();

  return (
    <main className="grain min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-md bg-harbor text-white">
              <Boxes size={20} />
            </div>
            <div>
              <p className="font-black text-ink">Ship2Aruba {role}</p>
              <p className="text-sm text-ink/58">{name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              title="Sign out"
              onClick={async () => {
                await fetch("/api/auth/logout", { method: "POST" });
                router.push(role === "Admin" ? "/admin/login" : "/client/login");
                router.refresh();
              }}
              className="grid h-10 w-10 place-items-center rounded-md bg-ink text-white transition hover:bg-harbor"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-7">{children}</div>
    </main>
  );
}

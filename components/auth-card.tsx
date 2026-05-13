"use client";

import { ArrowRight, Boxes, LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Role } from "@/lib/ship-data";

type AuthCardProps = {
  role: Role;
  title: string;
  subtitle: string;
  redirectTo: string;
};

export function AuthCard({ role, title, subtitle, redirectTo }: AuthCardProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, role }),
    });

    if (!response.ok) {
      const data = await readJson(response);
      setError(data.error || "Invalid credentials for this portal.");
      return;
    }

    router.push(redirectTo);
    router.refresh();
  }

  return (
    <main className="grain min-h-screen px-5 py-8">
      <section className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
        <div>
          <div className="mb-7 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-md bg-harbor text-white">
              <Boxes size={22} />
            </div>
            <div>
              <p className="text-lg font-black">Ship2Aruba</p>
              <p className="text-sm text-ink/60">Secure {role} portal</p>
            </div>
          </div>
          <h1 className="max-w-xl text-5xl font-black leading-tight text-ink">{title}</h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-ink/68">{subtitle}</p>
        </div>

        <form onSubmit={onSubmit} className="rounded-lg border border-line bg-white p-6 shadow-soft">
          <div className="mb-6 grid h-12 w-12 place-items-center rounded-md bg-mist text-harbor">
            <LockKeyhole size={24} />
          </div>
          <label className="block">
            <span className="text-sm font-black text-ink">Email</span>
            <input
              className="focus-ring mt-2 w-full rounded-md border border-line bg-white px-4 py-3 text-ink"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              autoComplete="email"
            />
          </label>
          <label className="mt-4 block">
            <span className="text-sm font-black text-ink">Password</span>
            <input
              className="focus-ring mt-2 w-full rounded-md border border-line bg-white px-4 py-3 text-ink"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              autoComplete="current-password"
            />
          </label>
          {error ? <p className="mt-4 rounded-md bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</p> : null}
          <button className="mt-6 flex w-full items-center justify-between rounded-md bg-harbor px-5 py-4 font-black text-white transition hover:bg-reef">
            Enter portal <ArrowRight size={20} />
          </button>
        </form>
      </section>
    </main>
  );
}

async function readJson(response: Response): Promise<{ error?: string }> {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

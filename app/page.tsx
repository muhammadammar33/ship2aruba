import { ArrowRight, Boxes, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <main className="grain min-h-screen px-5 py-8">
      <section className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col justify-between">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-md bg-harbor text-white">
              <Boxes size={22} />
            </div>
            <div>
              <p className="text-lg font-black text-ink">Ship2Aruba</p>
              <p className="text-sm text-ink/60">Operations portal</p>
            </div>
          </div>
        </nav>

        <div className="flex flex-1 items-center py-12">
          <div className="max-w-4xl">
            <p className="mb-4 inline-flex rounded-md bg-white px-3 py-2 text-sm font-bold text-harbor shadow-sm ring-1 ring-line">
              Package intake to shipped status
            </p>
            <h1 className="max-w-3xl text-5xl font-black leading-[1.02] text-ink md:text-7xl">
              Ship2Aruba package forwarding console
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-ink/68">
              Separate admin and client workspaces for package assignment, invoice upload,
              invoice review, ship requests, and shipment status tracking.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <Link
                href="/admin/login"
                className="group flex items-center justify-between rounded-md bg-harbor px-5 py-4 font-bold text-white shadow-soft transition hover:bg-reef"
              >
                <span className="flex items-center gap-3">
                  <ShieldCheck size={20} /> Admin login
                </span>
                <ArrowRight className="transition group-hover:translate-x-1" size={20} />
              </Link>
              <Link
                href="/client/login"
                className="group flex items-center justify-between rounded-md bg-flame px-5 py-4 font-bold text-white shadow-soft transition hover:bg-[#d94d14]"
              >
                <span className="flex items-center gap-3">
                  <UserRound size={20} /> Client login
                </span>
                <ArrowRight className="transition group-hover:translate-x-1" size={20} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

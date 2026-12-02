"use client";
import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { OwnerContext, useOwner } from "@/lib/client";
import { Logo } from "@/components/ui";

const NAV = [
  ["/dashboard", "Today"], ["/dashboard/calendar", "Calendar"], ["/dashboard/customers", "Customers"],
  ["/dashboard/reminders", "Reminders"], ["/dashboard/services", "Services"], ["/dashboard/staff", "Staff & hours"],
  ["/dashboard/holidays", "Holidays"],
];

export default function Layout({ children }) {
  return <Suspense><Shell>{children}</Shell></Suspense>;
}

function Shell({ children }) {
  const owner = useOwner();
  const [biz, act, error] = owner;
  const path = usePathname();
  const router = useRouter();

  async function logout() { await fetch("/api/login", { method: "DELETE" }); router.push("/"); }

  return (
    <OwnerContext value={owner}>
      <div className="flex flex-1 flex-col md:flex-row">
        <aside className="border-b border-line bg-white md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:border-r md:border-b-0">
          <div className="flex items-center justify-between px-5 py-4"><Logo />{biz && <button onClick={logout} className="text-sm text-ink/60 md:hidden">Log out</button>}</div>
          {biz && (
            <div className="hidden px-5 pb-4 md:block">
              <p className="font-serif text-lg font-semibold text-sage">{biz.name}</p>
              <p className="text-sm text-ink/60">{biz.area}</p>
            </div>
          )}
          <nav className="flex gap-1 overflow-x-auto px-3 pb-3 [scrollbar-width:none] md:flex-col md:overflow-visible">
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
                className={`shrink-0 rounded-lg px-3 py-2 text-sm transition-colors ${path === href ? "bg-sage-soft font-medium text-sage-dark" : "text-ink/70 hover:bg-cream"}`}>{label}</Link>
            ))}
          </nav>
          {biz && (
            <div className="hidden space-y-2 border-t border-line px-5 py-4 text-sm md:block">
              <a href={`/b/${biz.slug}`} target="_blank" className="block text-sage underline">Open your booking page</a>
              <button onClick={() => confirm("Reset all demo data to the sample day?") && act("reset")} className="block text-ink/60 hover:text-ink">Reset demo data</button>
              <button onClick={logout} className="block text-ink/60 hover:text-ink">Log out</button>
            </div>
          )}
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 md:px-8">
          {error && <p className="mb-4 rounded-xl bg-rose-soft px-4 py-3 text-sm" role="alert">{error}</p>}
          {biz ? children : <p className="py-20 text-center text-ink/60">Loading…</p>}
        </main>
      </div>
    </OwnerContext>
  );
}

"use client";
import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { OwnerContext, useOwner } from "@/lib/client";
import { Icon, Logo } from "@/components/ui";

const NAV = [
  ["/dashboard", "Today", "today"], ["/dashboard/calendar", "Calendar", "calendar"], ["/dashboard/customers", "Customers", "users"],
  ["/dashboard/reminders", "Reminders", "bell"], ["/dashboard/services", "Services", "list"], ["/dashboard/staff", "Staff & hours", "team"],
  ["/dashboard/holidays", "Holidays", "leaf"],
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
  const side = "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-paper/60 transition-colors hover:bg-paper/5 hover:text-paper";

  return (
    <OwnerContext value={owner}>
      <div data-kind={biz?.kind} className="flex flex-1 flex-col md:flex-row">
        <aside className="grain sticky top-0 z-20 bg-ink text-paper md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col">
          <div className="flex items-center justify-between px-5 py-4 md:py-6">
            <Logo light />
            {biz && <button onClick={logout} className="flex items-center gap-1.5 text-sm text-paper/60 md:hidden"><Icon name="out" />Log out</button>}
          </div>
          {biz && (
            <div className="mx-3 mb-4 hidden items-center gap-3 rounded-2xl bg-paper/5 p-3 md:flex">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent font-serif text-paper">{biz.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
              <span className="min-w-0 leading-tight"><span className="block truncate font-medium">{biz.name}</span><span className="block truncate text-xs text-paper/50">{biz.area}</span></span>
            </div>
          )}
          <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible">
            {NAV.map(([href, label, icon]) => {
              const on = path === href;
              return (
                <Link key={href} href={href} aria-current={on ? "page" : undefined}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors ${on ? "bg-paper font-medium text-ink" : "text-paper/65 hover:bg-paper/5 hover:text-paper"}`}>
                  <Icon name={icon} className={`h-4 w-4 ${on ? "text-accent" : ""}`} />{label}
                </Link>
              );
            })}
          </nav>
          {biz && (
            <div className="hidden space-y-0.5 border-t border-paper/10 px-3 py-4 md:block">
              <a href={`/b/${biz.slug}`} target="_blank" className={side}><Icon name="link" />Your booking page</a>
              <button onClick={() => confirm("Reset all demo data to the sample day?") && act("reset")} className={side}><Icon name="reset" />Reset demo data</button>
              <button onClick={logout} className={side}><Icon name="out" />Log out</button>
            </div>
          )}
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 md:px-10 md:py-10">
          <div className="mx-auto max-w-6xl">
            {error && <p className="mb-4 flex items-center gap-2 rounded-2xl bg-rose-soft px-4 py-3 text-sm text-rose" role="alert"><Icon name="alert" />{error}</p>}
            {biz ? children : (
              <div className="space-y-4 py-4" aria-label="Loading">
                <span className="shimmer block h-9 w-64 rounded-xl" />
                <span className="shimmer block h-24 rounded-3xl" />
                <span className="shimmer block h-72 rounded-3xl" />
              </div>
            )}
          </div>
        </main>
      </div>
    </OwnerContext>
  );
}

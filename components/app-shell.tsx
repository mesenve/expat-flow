"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  Building2,
  ClipboardList,
  FileCheck2,
  CalendarDays,
  Globe2,
  LayoutDashboard,
  Menu,
  ScrollText,
  Search,
  Stamp,
  Users,
} from "lucide-react";

const links = [
  ["/", "Özet", LayoutDashboard],
  ["/personel", "Personel", Users],
  ["/sirketler", "Şirketler", Building2],
  ["/harita", "Harita", Globe2],
  ["/takvim", "Takvim", CalendarDays],
  ["/izinler", "Çalışma izinleri", Stamp],
  ["/surecler", "Resmi süreçler", ScrollText],
  ["/talepler", "İşveren talepleri", ClipboardList],
  ["/raporlar", "Raporlar", FileCheck2],
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const query = searchParams.get("q") ?? "";

  return (
    <div className="min-h-full bg-[#f3f2ee] p-3 text-[#171717] sm:p-4">
      <div className="mx-auto flex min-h-[calc(100vh-1.5rem)] max-w-[1440px] overflow-hidden rounded-[28px] bg-[#f7f6f2] shadow-sm">
        <aside className="hidden w-56 shrink-0 flex-col px-3 py-5 lg:flex">
          <Link href="/" className="flex items-center gap-2 px-2">
            <span className="grid size-8 place-items-center rounded-lg bg-[#262625] text-[11px] font-semibold text-white">EF</span>
            <span className="text-sm font-semibold">Expat Flow</span>
          </Link>
          <nav className="mt-6 grid gap-1">
            {links.map(([href, label, Icon]) => {
              const active = isActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm ${active ? "bg-[#fff4c2] font-medium text-[#171717]" : "text-[#5c5c5c] hover:bg-white/80"}`}
                >
                  <Icon className="size-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-3 px-4 py-4 lg:px-6">
            <Link href="/" className="flex items-center gap-2 lg:hidden">
              <span className="grid size-8 place-items-center rounded-full bg-foreground text-[11px] font-semibold text-white">EF</span>
              <span className="text-sm font-semibold">Expat Flow</span>
            </Link>
            <form action="/personel" className="ml-auto flex min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-3 py-2 shadow-sm sm:flex-none">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <input
                name="q"
                defaultValue={query}
                placeholder="Personel ara"
                className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground sm:w-44"
              />
            </form>
            <Link href="/surecler" aria-label="Geciken süreçler" className="relative grid size-10 place-items-center rounded-full bg-white shadow-sm">
              <Bell className="size-4" />
              <span className="absolute right-2 top-2 size-1.5 rounded-full bg-red-500" />
            </Link>
            <button
              type="button"
              className="grid size-10 place-items-center rounded-full bg-white shadow-sm lg:hidden"
              aria-expanded={open}
              aria-label="Menü"
              onClick={() => setOpen((value) => !value)}
            >
              <Menu className="size-4" />
            </button>
          </header>
          {open ? (
            <nav className="mx-4 mb-2 grid gap-1 rounded-3xl bg-white p-2 shadow-sm lg:hidden">
              {links.map(([href, label, Icon]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2 rounded-2xl px-3 py-2.5 text-sm ${isActive(pathname, href) ? "bg-muted font-medium" : "text-muted-foreground"}`}
                >
                  <Icon className="size-4" />
                  {label}
                </Link>
              ))}
            </nav>
          ) : null}
          <main className="w-full px-4 pb-6 lg:px-6">{children}</main>
        </div>
      </div>
    </div>
  );
}

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Building2,
  ClipboardList,
  FileCheck2,
  LayoutDashboard,
  Menu,
  ScrollText,
  Stamp,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const links = [
  ["/", "Özet", LayoutDashboard],
  ["/personel", "Personel", Users],
  ["/sirketler", "Şirketler", Building2],
  ["/izinler", "Çalışma izinleri", Stamp],
  ["/surecler", "Resmi süreçler", ScrollText],
  ["/talepler", "İşveren talepleri", ClipboardList],
  ["/raporlar", "Raporlar", FileCheck2],
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-full bg-background text-foreground">
      <div className="mx-auto flex min-h-full max-w-[1440px]">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col px-4 py-5 lg:flex">
          <Brand />
          <nav className="mt-8 grid gap-1">
            {links.map(([href, label, Icon]) => (
              <NavLink key={href} href={href} label={label} icon={<Icon className="size-4" />} active={isActive(pathname, href)} />
            ))}
          </nav>
          <p className="mt-auto rounded-2xl bg-white/70 px-3 py-3 text-xs leading-5 text-muted-foreground">
            Yurt dışından gelen personelin izin, evrak ve resmi süreç takibi.
          </p>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 lg:hidden">
            <Brand />
            <Button type="button" variant="secondary" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
              <Menu className="size-4" />
              Menü
            </Button>
          </header>
          {open ? (
            <nav className="mx-4 mb-2 grid gap-1 rounded-2xl bg-card p-2 shadow-sm lg:hidden">
              {links.map(([href, label, Icon]) => (
                <NavLink
                  key={href}
                  href={href}
                  label={label}
                  icon={<Icon className="size-4" />}
                  active={isActive(pathname, href)}
                  onClick={() => setOpen(false)}
                />
              ))}
            </nav>
          ) : null}
          <main className="w-full px-4 pb-8 pt-2 lg:px-6 lg:pt-6">{children}</main>
        </div>
      </div>
    </div>
  );
}

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5 px-2">
      <span className="grid size-9 place-items-center rounded-2xl bg-primary text-sm font-semibold text-primary-foreground">EF</span>
      <span>
        <span className="block text-sm font-semibold tracking-tight">Expat Flow</span>
        <span className="block text-xs text-muted-foreground">Personel operasyonu</span>
      </span>
    </Link>
  );
}

function NavLink({
  href,
  label,
  icon,
  active,
  onClick,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm transition-colors ${
        active ? "bg-white font-medium text-foreground shadow-sm" : "text-muted-foreground hover:bg-white/70 hover:text-foreground"
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

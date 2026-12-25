"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const links = [
  ["/", "Özet"],
  ["/personel", "Personel"],
  ["/sirketler", "Şirketler"],
  ["/izinler", "Çalışma izinleri"],
  ["/surecler", "Resmi süreçler"],
  ["/talepler", "İşveren talepleri"],
  ["/raporlar", "Raporlar"],
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-full bg-[oklch(0.975_0.01_85)] text-foreground">
      <header className="sticky top-0 z-30 border-b bg-[oklch(0.28_0.04_250)] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="font-heading text-base font-semibold tracking-tight">
            Expat Flow
          </Link>
          <Button
            type="button"
            variant="secondary"
            className="md:hidden"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            Menü
          </Button>
          <nav className="hidden items-center gap-1 md:flex">
            {links.map(([href, label]) => (
              <NavLink key={href} href={href} label={label} active={isActive(pathname, href)} />
            ))}
          </nav>
        </div>
        {open ? (
          <nav className="grid gap-1 border-t border-white/10 px-4 py-3 md:hidden">
            {links.map(([href, label]) => (
              <NavLink
                key={href}
                href={href}
                label={label}
                active={isActive(pathname, href)}
                onClick={() => setOpen(false)}
              />
            ))}
          </nav>
        ) : null}
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-6">{children}</main>
    </div>
  );
}

function NavLink({
  href,
  label,
  active,
  onClick,
}: {
  href: string;
  label: string;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`rounded-lg px-2.5 py-1.5 text-sm ${active ? "bg-white text-[oklch(0.28_0.04_250)]" : "text-white/85 hover:bg-white/10"}`}
    >
      {label}
    </Link>
  );
}

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

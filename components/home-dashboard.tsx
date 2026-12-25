"use client";

import Link from "next/link";
import { useState } from "react";
import { BrandMark, PersonAvatar } from "@/components/person-avatar";

export type HomeDay = { iso: string; label: string; count: number; items: string[] };
export type HomeSlice = { label: string; count: number };
export type HomePriority = { key: string; title: string; meta: string; href: string; tone: string; personName?: string };
export type HomeCompany = { name: string; count: number };

export function HomeDashboard({
  headline,
  health,
  personnel,
  working,
  companies,
  openProcesses,
  openRequests,
  missing,
  countries,
  days,
  slices,
  priorities,
  employers,
}: {
  headline: string;
  health: number;
  personnel: number;
  working: number;
  companies: number;
  openProcesses: number;
  openRequests: number;
  missing: number;
  countries: number;
  days: HomeDay[];
  slices: HomeSlice[];
  priorities: HomePriority[];
  employers: HomeCompany[];
}) {
  const [activeDay, setActiveDay] = useState<HomeDay | null>(() => days.find((day) => day.count > 0) ?? days[0] ?? null);
  const peak = Math.max(1, ...days.map((day) => day.count));
  const spark = sparkPath(days.map((day) => day.count));

  return (
    <div className="relative">
      <div className="pointer-events-none absolute -inset-6 -z-10 bg-[radial-gradient(circle_at_12%_8%,rgba(240,196,25,0.28),transparent_34%),radial-gradient(circle_at_92%_88%,rgba(23,23,23,0.08),transparent_32%)]" />

      <section className="grid gap-3 xl:grid-cols-[1.35fr_0.8fr_0.85fr]">
        <article className="rounded-[28px] bg-white p-5 shadow-[0_10px_30px_rgba(23,23,23,0.04)] sm:p-6">
          <p className="max-w-md text-[28px] font-semibold leading-tight tracking-tight text-[#171717] sm:text-[32px]">{headline}</p>
          <p className="mt-4 text-sm text-[#5c5c5c]">Evrakı tam dosya oranı</p>
          <p className="mt-1 bg-[linear-gradient(90deg,#171717_0%,#8a6a00_55%,#f0c419_100%)] bg-clip-text text-6xl font-semibold tracking-tight text-transparent sm:text-7xl">
            {health}
            <span className="ml-1 text-3xl">%</span>
          </p>
          <svg viewBox="0 0 320 72" className="mt-2 h-16 w-full" role="img" aria-label="Önümüzdeki 21 günde tarih sayısı">
            <path d={spark} fill="none" stroke="#f0c419" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <p className="mt-1 text-xs text-[#8a8a8a]">Çizgi, önümüzdeki 21 günün tarih sayısını gösterir.</p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#5c5c5c]">
            <span>Personel <b className="text-[#171717]">{personnel}</b></span>
            <span>Çalışan <b className="text-[#171717]">{working}</b></span>
            <span>Eksik dosya <b className="text-[#8a6a00]">{missing}</b></span>
          </div>
        </article>

        <article className="relative overflow-hidden rounded-[28px] bg-white p-5 shadow-[0_10px_30px_rgba(23,23,23,0.04)]">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-[#171717]">İşverenler</p>
            <Link href="/sirketler" className="text-xs text-[#5c5c5c]">Şirketler</Link>
          </div>
          <div className="relative mx-auto mt-4 h-28 w-40">
            <div className="absolute inset-x-4 top-6 h-16 rotate-[-8deg] rounded-[28px] bg-[linear-gradient(135deg,#171717,#f0c419)] opacity-90" />
            <div className="absolute inset-x-8 top-2 h-16 rotate-[10deg] rounded-[28px] bg-[linear-gradient(135deg,#ffe27a,#f0c419)]" />
          </div>
          <p className="mt-2 text-5xl font-semibold tracking-tight text-[#171717]">
            {companies}
            <span className="text-2xl text-[#8a6a00]">+</span>
          </p>
          <p className="mt-1 text-sm text-[#5c5c5c]">Kayıtlı işveren şirket</p>
          <div className="mt-4 flex gap-6 text-sm">
            <p><span className="text-[#5c5c5c]">Ülke</span> <b>{countries}</b></p>
            <p><span className="text-[#5c5c5c]">Talep</span> <b className="text-[#8a6a00]">{openRequests}</b></p>
          </div>
        </article>

        <article className="rounded-[28px] bg-white p-5 shadow-[0_10px_30px_rgba(23,23,23,0.04)]">
          <div className="flex items-start justify-between">
            <p className="text-sm font-medium text-[#171717]">Evrak sağlığı</p>
            <Link href="/personel" className="text-xs text-[#5c5c5c]">Dosyalar</Link>
          </div>
          <Gauge value={health} />
          <p className="text-center text-xs text-[#5c5c5c]">Evrakı tam dosya oranı</p>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <p><span className="block text-[#5c5c5c]">Açık süreç</span><b>{openProcesses}</b></p>
            <p><span className="block text-[#5c5c5c]">Tam dosya</span><b className="text-[#8a6a00]">{health}%</b></p>
          </div>
        </article>
      </section>

      <section className="mt-3 grid gap-3 xl:grid-cols-[1.25fr_0.75fr]">
        <article className="flex h-full flex-col rounded-[28px] bg-white p-5 shadow-[0_10px_30px_rgba(23,23,23,0.04)]">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Yaklaşan tarih yoğunluğu</h2>
              <p className="text-sm text-[#5c5c5c]">Önümüzdeki üç haftada pasaport, izin, sözleşme ve süreç tarihleri.</p>
            </div>
            <Link href="/takvim" className="text-xs text-[#5c5c5c]">Takvim</Link>
          </div>
          <div className="mt-5 flex flex-1 flex-col justify-center overflow-x-auto">
            <div className="grid gap-1 sm:gap-2" style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}>
              {days.map((day, index) => {
                const selected = activeDay?.iso === day.iso;
                const monthStart = day.iso.endsWith("-01") || day.iso === days[0]?.iso;
                const showDay = selected || monthStart || index === days.length - 1 || index % 5 === 0;
                return (
                  <button
                    key={day.iso}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`${day.label}, ${day.count} tarih`}
                    className={`grid min-w-0 justify-items-center gap-1.5 rounded-xl py-1 ${selected ? "bg-[#fff8d6]" : ""}`}
                    onMouseEnter={() => setActiveDay(day)}
                    onFocus={() => setActiveDay(day)}
                    onClick={() => setActiveDay(day)}
                  >
                    {Array.from({ length: 6 }, (_, row) => {
                      const filled = day.count > 0 && row >= 6 - Math.min(6, day.count + 1);
                      const hot = filled && day.count >= peak;
                      return (
                        <span
                          key={row}
                          className={`size-2 rounded-full sm:size-3 ${hot ? "bg-[#171717]" : filled ? "bg-[#f0c419]" : "bg-[#f1f1ee]"}`}
                        />
                      );
                    })}
                    <span className={`mt-1 text-[10px] leading-none text-[#8a8a8a] ${showDay ? "" : "max-sm:invisible"}`}>{day.iso.slice(8)}</span>
                    <span className="h-3 text-[9px] leading-none text-[#b0b0b0]">{monthStart ? monthShort(day.iso) : ""}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-4 border-t border-[#f1f1ee] pt-4">
            {activeDay ? (
              <>
                <p className="text-sm font-medium text-[#171717]">
                  {activeDay.label}
                  <span className="ml-2 font-normal text-[#5c5c5c]">{activeDay.count} tarih</span>
                </p>
                <p className="mt-1 text-sm text-[#5c5c5c]">
                  {activeDay.items.length ? activeDay.items.join(" · ") : "Bu günde kayıtlı tarih yok."}
                </p>
              </>
            ) : null}
          </div>
        </article>

        <article className="flex h-full flex-col rounded-[28px] bg-white p-5 shadow-[0_10px_30px_rgba(23,23,23,0.04)]">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Dosya dağılımı</h2>
              <p className="text-sm text-[#5c5c5c]">Personel durumuna göre.</p>
            </div>
            <Link href="/personel?gorunum=harita" className="text-xs text-[#5c5c5c]">Harita</Link>
          </div>
          <FanChart slices={slices} />
          <ul className="mt-2 grid gap-1.5">
            {slices.map((slice, index) => (
              <li key={slice.label} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span className={`size-2.5 rounded-full ${index % 2 === 0 ? "bg-[#171717]" : "bg-[#f0c419]"}`} />
                  {slice.label}
                </span>
                <b>{slice.count}</b>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="mt-3 grid gap-3 lg:grid-cols-[1.2fr_0.8fr]">
        <article className="rounded-[28px] bg-white p-5 shadow-[0_10px_30px_rgba(23,23,23,0.04)]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">Öncelikli işler</h2>
            <Link href="/surecler" className="text-xs text-[#5c5c5c]">Tümü</Link>
          </div>
          <ul className="grid gap-3">
            {priorities.map((item) => (
              <li key={item.key} className="flex items-center gap-3">
                {item.personName ? <PersonAvatar name={item.personName} size="sm" /> : <span className="grid size-8 place-items-center rounded-full bg-[#f4f4f1] text-xs">{item.title.slice(0, 1)}</span>}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="truncate text-xs text-[#5c5c5c]">{item.meta}</p>
                </div>
                <span className="hidden h-6 w-10 items-end gap-0.5 sm:flex" aria-hidden="true">
                  {[40, 70, 55, 90].map((height) => (
                    <span key={height} className="w-1 rounded-full bg-[#f0c419]" style={{ height: `${height}%` }} />
                  ))}
                </span>
                <Link href={item.href} className="rounded-full bg-[#171717] px-3 py-1.5 text-xs font-medium text-white">Aç</Link>
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-[28px] bg-white p-5 shadow-[0_10px_30px_rgba(23,23,23,0.04)]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">İşveren kadrosu</h2>
            <Link href="/personel?gorunum=harita" className="rounded-full bg-[#fff4c2] px-2.5 py-1 text-xs font-medium text-[#171717]">Harita</Link>
          </div>
          <ul className="grid gap-3">
            {employers.map((company) => (
              <li key={company.name} className="flex items-center gap-3">
                <BrandMark name={company.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{company.name}</p>
                  <p className="text-xs text-[#5c5c5c]">{company.count} personel</p>
                </div>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </div>
  );
}

function Gauge({ value }: { value: number }) {
  const radius = 68;
  const length = Math.PI * radius;
  const filled = (Math.max(0, Math.min(100, value)) / 100) * length;
  return (
    <div className="relative mx-auto mt-2 h-36 w-52">
      <svg viewBox="0 0 180 110" className="h-full w-full">
        <path d="M22 96 A68 68 0 0 1 158 96" fill="none" stroke="#f1f1ee" strokeWidth="14" strokeLinecap="round" />
        <path
          d="M22 96 A68 68 0 0 1 158 96"
          fill="none"
          stroke="url(#gauge-yellow)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${length}`}
        />
        <defs>
          <linearGradient id="gauge-yellow" x1="0" x2="1">
            <stop offset="0%" stopColor="#171717" />
            <stop offset="55%" stopColor="#c8a117" />
            <stop offset="100%" stopColor="#f0c419" />
          </linearGradient>
        </defs>
      </svg>
      <p className="absolute inset-x-0 bottom-3 text-center text-4xl font-semibold tracking-tight text-[#171717]">{value}%</p>
    </div>
  );
}

function FanChart({ slices }: { slices: HomeSlice[] }) {
  const total = Math.max(1, slices.reduce((sum, slice) => sum + slice.count, 0));
  const max = Math.max(1, ...slices.map((slice) => slice.count));
  return (
    <div className="relative mx-auto mt-1 flex min-h-72 w-full flex-1 items-center justify-center">
      <svg viewBox="8 32 312 174" className="h-full min-h-72 w-full">
        {slices.map((slice, index) => {
          const start = -68 + index * (136 / Math.max(1, slices.length - 1 || 1));
          const height = 86 + (slice.count / max) * 58;
          return (
            <g key={slice.label} transform={`translate(160 186) rotate(${start})`}>
              <rect x="-22" y={-height} width="44" height={height} rx="22" fill={index % 2 === 0 ? "#171717" : "#f0c419"} />
            </g>
          );
        })}
      </svg>
      <p className="sr-only">{total} dosya</p>
    </div>
  );
}

function monthShort(iso: string) {
  return new Intl.DateTimeFormat("tr-TR", { month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}

function sparkPath(values: number[]) {
  if (values.length === 0) return "";
  const max = Math.max(1, ...values);
  return values
    .map((value, index) => {
      const x = (index / Math.max(1, values.length - 1)) * 320;
      const y = 60 - (value / max) * 46;
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

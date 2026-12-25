"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BrandMark, PersonAvatar } from "@/components/person-avatar";
import { countryId, originSentence } from "@/lib/origins";
import { formatDate, labelOf, PERSONNEL_STATUS } from "@/lib/labels";
import world from "@/lib/world-paths.json";

export type OriginPerson = {
  id: number;
  full_name: string;
  nationality: string;
  job_title: string;
  status: string;
  arrival_on: string | null;
  passport_expires_on: string | null;
  company_name: string;
  missing_docs: number;
};

type CountryShape = { id: string; name: string; d: string; x: number; y: number };

const shapes = world as CountryShape[];
const filters = [
  ["", "Tümü"],
  ["calisiyor", "Çalışıyor"],
  ["basvuru", "Başvuru"],
  ["aday", "Aday"],
] as const;

export function OriginStory({ people, today, showStatusFilters = true }: { people: OriginPerson[]; today: string; showStatusFilters?: boolean }) {
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);

  const visible = useMemo(
    () => people.filter((person) => !status || person.status === status),
    [people, status],
  );

  const chapters = useMemo(() => {
    const groups = new Map<string, OriginPerson[]>();
    for (const person of visible) {
      const id = countryId(person.nationality);
      if (!id) continue;
      const list = groups.get(id) ?? [];
      list.push(person);
      groups.set(id, list);
    }
    return [...groups.entries()]
      .map(([id, members]) => ({
        id,
        name: members[0]?.nationality ?? id,
        people: members,
        attention: members.some((person) => person.passport_expires_on && person.passport_expires_on < today),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "tr"));
  }, [visible, today]);

  const unmatched = visible.filter((person) => !countryId(person.nationality));
  const active = chapters.find((chapter) => chapter.id === selected) ?? null;
  const maxCount = Math.max(1, ...chapters.map((chapter) => chapter.people.length));

  useEffect(() => {
    if (!playing || chapters.length === 0) return;
    const timer = window.setInterval(() => {
      setSelected((current) => {
        const index = chapters.findIndex((chapter) => chapter.id === current);
        return chapters[(index + 1) % chapters.length]?.id ?? null;
      });
    }, 2800);
    return () => window.clearInterval(timer);
  }, [playing, chapters]);

  function choose(id: string | null) {
    setPlaying(false);
    setSelected(id);
  }

  function step(delta: number) {
    if (chapters.length === 0) return;
    setPlaying(false);
    const index = chapters.findIndex((chapter) => chapter.id === selected);
    const next = index < 0 ? 0 : (index + delta + chapters.length) % chapters.length;
    setSelected(chapters[next]?.id ?? null);
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {showStatusFilters
          ? filters.map(([value, label]) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setStatus(value);
                  setPlaying(false);
                  const next = people.filter((person) => !value || person.status === value);
                  const ids = [...new Set(next.map((person) => countryId(person.nationality)).filter(Boolean))];
                  setSelected(ids.length === 1 ? ids[0] ?? null : null);
                }}
                className={`rounded-full px-3 py-1.5 text-sm ${status === value ? "bg-[#262625] text-white" : "bg-white text-[#262625] ring-1 ring-black/10"}`}
              >
                {label}
              </button>
            ))
          : null}
        <button
          type="button"
          onClick={() => {
            if (chapters.length === 0) return;
            setSelected((current) => current ?? chapters[0]?.id ?? null);
            setPlaying((value) => !value);
          }}
          className="ml-auto rounded-full bg-[#3366EE] px-3 py-1.5 text-sm font-medium text-white"
        >
          {playing ? "Hikayeyi durdur" : "Hikayeyi oynat"}
        </button>
      </div>

      <div className="grid gap-3 xl:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="rounded-2xl bg-white p-4 ring-1 ring-black/5">
          <p className="text-sm text-muted-foreground">Seçili görünüm</p>
          <p className="mt-1 text-4xl font-semibold tracking-tight">{chapters.length}</p>
          <p className="text-sm text-muted-foreground">{visible.length} kişi, haritada işaretli ülke</p>
          <ul className="mt-4 grid gap-2">
            {chapters.map((chapter) => (
              <li key={chapter.id}>
                <button type="button" onClick={() => choose(chapter.id)} className="w-full text-left">
                  <span className="flex items-center justify-between text-sm">
                    <span className="font-medium">{chapter.name}</span>
                    <span>{chapter.people.length}</span>
                  </span>
                  <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-[#f4f4f3]">
                    <span
                      className={`block h-full rounded-full ${chapter.attention ? "bg-[#d4533e]" : "bg-[#3366EE]"}`}
                      style={{ width: `${(chapter.people.length / maxCount) * 100}%` }}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {unmatched.length > 0 ? (
            <p className="mt-4 text-xs text-muted-foreground">
              Haritada eşleşmeyen uyruk: {unmatched.map((person) => person.nationality).join(", ")}
            </p>
          ) : null}
        </aside>

        <section className="relative overflow-hidden rounded-2xl bg-[#e7eef2] ring-1 ring-black/5">
          <svg viewBox="0 0 960 500" className="h-auto w-full" role="img" aria-label="Personelin geldiği ülkeler">
            {shapes.map((shape, index) => {
              const chapter = chapters.find((item) => item.id === shape.id);
              const isTurkey = shape.id === "792";
              const isSelected = selected === shape.id;
              const fill = isSelected ? "#262625" : chapter ? "#3366EE" : isTurkey ? "#c5d0c8" : "#d5ddd8";
              return (
                <path
                  key={`${shape.name || "country"}-${index}`}
                  d={shape.d}
                  fill={fill}
                  stroke="#ffffff"
                  strokeWidth={0.7}
                  className={chapter || isTurkey ? "cursor-pointer" : undefined}
                  onClick={() => {
                    if (chapter) choose(shape.id);
                    else if (isTurkey) choose(null);
                  }}
                >
                  <title>{chapter ? `${chapter.name}: ${chapter.people.length} kişi` : shape.name}</title>
                </path>
              );
            })}
            {chapters.map((chapter) => {
              const shape = shapes.find((item) => item.id === chapter.id);
              if (!shape) return null;
              return (
                <g key={`mark-${chapter.id}`}>
                  {selected === chapter.id ? <circle cx={shape.x} cy={shape.y} r={14} fill="none" stroke="#262625" strokeWidth={2.5} /> : null}
                  <circle cx={shape.x} cy={shape.y} r={selected === chapter.id ? 8 : 6.5} fill={chapter.attention ? "#d4533e" : "#ffffff"} stroke="#262625" strokeWidth={1.4} />
                  <circle
                    cx={shape.x}
                    cy={shape.y}
                    r={16}
                    fill="transparent"
                    className="cursor-pointer"
                    onClick={() => choose(chapter.id)}
                  >
                    <title>{chapter.name}</title>
                  </circle>
                </g>
              );
            })}
          </svg>
          <p className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-xs text-muted-foreground">
            Koyu halka seçili ülke. Kırmızı nokta: süresi dolmuş pasaport. Türkiye varış noktası.
          </p>
        </section>
      </div>

      <section className="rounded-2xl bg-white p-4 ring-1 ring-black/5 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs text-muted-foreground">Hikaye</p>
            <h2 className="text-xl font-semibold tracking-tight">{active ? active.name : "Bir ülke seçin"}</h2>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => step(-1)} className="rounded-full px-3 py-1.5 text-sm ring-1 ring-black/10">
              Önceki
            </button>
            <button type="button" onClick={() => step(1)} className="rounded-full bg-[#262625] px-3 py-1.5 text-sm text-white">
              Sonraki
            </button>
          </div>
        </div>
        {active ? (
          <ul className="mt-4 grid gap-3">
            {active.people.map((person) => {
              const expired = Boolean(person.passport_expires_on && person.passport_expires_on < today);
              return (
                <li key={person.id} className="grid gap-3 border-t border-black/5 pt-3 sm:grid-cols-[auto_1fr_auto] sm:items-center">
                  <PersonAvatar name={person.full_name} />
                  <div>
                    <p className="font-medium">{person.full_name}</p>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {originSentence({
                        fullName: person.full_name,
                        companyName: person.company_name,
                        jobTitle: person.job_title,
                        statusLabel: labelOf(PERSONNEL_STATUS, person.status),
                        arrival: person.arrival_on ? formatDate(person.arrival_on) : null,
                        passportExpired: expired,
                      })}
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      <BrandMark name={person.company_name} size="sm" />
                      {person.company_name}
                      {person.missing_docs > 0 ? ` · ${person.missing_docs} eksik evrak` : " · evrak tamam"}
                    </p>
                  </div>
                  <Link href={`/personel/${person.id}`} className="rounded-full bg-[#262625] px-3 py-1.5 text-center text-sm text-white">
                    Dosyayı aç
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            {chapters.length === 0
              ? "Bu filtrede haritaya işlenecek kişi yok."
              : `${visible.length} kişi ${chapters.length} ülkeden geliyor. Soldaki listeden veya haritadan bir ülke seçin; hikaye o ülkenin kişilerini anlatır.`}
          </p>
        )}
      </section>
    </div>
  );
}

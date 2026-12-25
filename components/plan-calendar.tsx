import Link from "next/link";
import { PersonAvatar } from "@/components/person-avatar";
import { daysUntil } from "@/lib/alerts";

export type CalendarPerson = {
  id: number;
  full_name: string;
  job_title: string;
  company_name: string;
};

export type CalendarBar = {
  personnel_id: number;
  label: string;
  starts_on: string;
  ends_on: string;
  tone: "contract" | "permit" | "process";
};

const tones = {
  contract: "bg-emerald-400 text-emerald-950",
  permit: "bg-violet-400 text-violet-950",
  process: "bg-sky-300 text-sky-950",
};

export function calendarBars(data: {
  today: string;
  contracts: { personnel_id: number; starts_on: string; ends_on: string }[];
  permits: { personnel_id: number; valid_until: string }[];
  processes: { personnel_id: number | null; due_on: string | null; status: string; title: string }[];
}): CalendarBar[] {
  return [
    ...data.contracts.map((contract) => ({
      personnel_id: contract.personnel_id,
      label: "Sözleşme bitişi",
      starts_on: shiftDays(contract.ends_on, -3),
      ends_on: contract.ends_on,
      tone: "contract" as const,
    })),
    ...data.permits.map((permit) => ({
      personnel_id: permit.personnel_id,
      label: "İzin bitişi",
      starts_on: shiftDays(permit.valid_until, -4),
      ends_on: permit.valid_until,
      tone: "permit" as const,
    })),
    ...data.processes
      .filter((process) => process.personnel_id && process.due_on && process.status !== "tamam")
      .map((process) => ({
        personnel_id: process.personnel_id as number,
        label: process.title,
        starts_on: process.due_on! < data.today ? process.due_on! : process.due_on!,
        ends_on: process.due_on! < data.today ? data.today : shiftDays(process.due_on!, 2),
        tone: "process" as const,
      })),
  ];
}

export function PlanCalendar({
  today,
  people,
  bars,
}: {
  today: string;
  people: CalendarPerson[];
  bars: CalendarBar[];
}) {
  const days = Array.from({ length: 14 }, (_, index) => addDays(today, index));
  const windowEnd = days[13] ?? today;

  return (
    <section className="overflow-hidden rounded-[28px] bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Planlanan tarihler</h2>
          <p className="mt-1 text-sm text-muted-foreground">Sözleşme, izin ve süreç tarihleri kişi satırında.</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Legend className="bg-emerald-400" label="Sözleşme" />
          <Legend className="bg-violet-400" label="Çalışma izni" />
          <Legend className="bg-sky-300" label="Süreç" />
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[920px]">
          <div className="grid border-b border-border pb-2" style={{ gridTemplateColumns: "200px repeat(14, minmax(0, 1fr))" }}>
            <p className="px-2 text-xs text-muted-foreground">Personel</p>
            {days.map((day) => {
              const weekend = isWeekend(day);
              const current = day === today;
              return (
                <div key={day} className={`rounded-xl px-1 py-1 text-center ${current ? "bg-sky-500 text-white" : ""}`}>
                  <p className={`text-[10px] uppercase ${current ? "text-white/80" : "text-muted-foreground"}`}>{weekday(day)}</p>
                  <p className="text-sm font-semibold">{Number(day.slice(8))}</p>
                  {weekend && !current ? <span className="sr-only">Hafta sonu</span> : null}
                </div>
              );
            })}
          </div>
          {people.map((person) => {
            const rowBars = bars
              .map((bar) => ({ bar, span: clip(bar.starts_on, bar.ends_on, today, windowEnd) }))
              .filter((item) => item.bar.personnel_id === person.id && item.span);
            return (
              <div key={person.id} className="grid items-center border-b border-border/70 py-2" style={{ gridTemplateColumns: "200px repeat(14, minmax(0, 1fr))" }}>
                <Link href={`/personel/${person.id}`} className="flex items-center gap-2 px-2">
                  <PersonAvatar name={person.full_name} size="sm" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{person.full_name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{person.job_title || person.company_name}</span>
                  </span>
                </Link>
                <div className="relative col-span-14 grid h-16" style={{ gridTemplateColumns: "repeat(14, minmax(0, 1fr))" }}>
                  {days.map((day) => (
                    <div
                      key={day}
                      className={`border-l border-white ${isWeekend(day) ? "bg-[repeating-linear-gradient(135deg,#f3f4f6_0_6px,#e5e7eb_6px_12px)]" : "bg-muted/40"}`}
                    />
                  ))}
                  {dayIndex(today, today) === 0 ? (
                    <span className="pointer-events-none absolute bottom-0 top-0 w-px bg-sky-500" style={{ left: `${((dayIndex(today, today) + 0.5) / 14) * 100}%` }} />
                  ) : null}
                  {rowBars.map(({ bar, span }, index) =>
                    span ? (
                      <div
                        key={`${bar.label}-${bar.starts_on}`}
                        className={`absolute flex h-6 items-center truncate rounded-full px-2 text-[11px] font-medium ${tones[bar.tone]}`}
                        style={{
                          top: 4 + Math.min(index, 2) * 18,
                          left: `calc(${(span.start / 14) * 100}% + 4px)`,
                          width: `calc(${(span.length / 14) * 100}% - 8px)`,
                        }}
                        title={`${bar.label} · ${bar.starts_on} – ${bar.ends_on}`}
                      >
                        {bar.label}
                      </div>
                    ) : null,
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1">
      <span className={`size-2.5 rounded-full ${className}`} />
      {label}
    </span>
  );
}

function shiftDays(iso: string, amount: number) {
  return addDays(iso, amount);
}

function addDays(iso: string, amount: number) {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function dayIndex(iso: string, start: string) {
  return daysUntil(iso, start);
}

function clip(start: string, end: string, windowStart: string, windowEnd: string) {
  const from = start < windowStart ? windowStart : start;
  const to = end > windowEnd ? windowEnd : end;
  if (to < from) return null;
  return { start: dayIndex(from, windowStart), length: dayIndex(to, from) + 1 };
}

function isWeekend(iso: string) {
  const day = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return day === 0 || day === 6;
}

function weekday(iso: string) {
  return new Intl.DateTimeFormat("tr-TR", { weekday: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}

import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { EmptyState, ExpiryBadge, Panel, PersonLink, SampleNote } from "@/components/page-bits";
import { collectExpiries } from "@/lib/alerts";
import { formatDate, labelOf, PROCESS_STATUS, REQUEST_STATUS } from "@/lib/labels";
import { dashboard } from "@/lib/queries";

export default function HomePage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Kayıtlar yükleniyor…</p>}>
      <HomeBody />
    </Suspense>
  );
}

async function HomeBody() {
  await io();
  const data = await dashboard();
  const alerts = data.people.flatMap((person) =>
    collectExpiries(
      [
        { label: "Pasaport", date: person.passport_expires_on },
        { label: "Vize", date: person.visa_expires_on },
        { label: "Oturma", date: person.residence_expires_on },
        { label: "Çalışma izni", date: person.permit_until },
        { label: "Sözleşme", date: person.contract_until },
      ],
      data.today,
    ).map((item) => ({ ...item, personId: person.id, personName: person.full_name })),
  );
  alerts.sort((a, b) => a.days - b.days);
  const missing = data.people.filter((person) => person.missing_docs > 0);
  const overdue = data.processes.filter(
    (process) => process.status !== "tamam" && process.due_on && process.due_on < data.today,
  );
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/Istanbul" }).format(new Date()),
  );
  const greeting = hour < 6 ? "İyi geceler" : hour < 12 ? "Günaydın" : hour < 18 ? "İyi günler" : "İyi akşamlar";

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{greeting}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">Bugün takip edilecekler</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            İzin, evrak ve resmi süreçlerde yaklaşan işler tek bakışta.
          </p>
        </div>
        <SampleNote />
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Personel" value={data.counts.personnel} hint={`${data.counts.working} kişi çalışıyor`} href="/personel" tone="mint" />
        <Stat label="Açık süreç" value={data.counts.open_processes} hint={`${overdue.length} süreç gecikti`} href="/surecler" tone="peach" />
        <Stat label="Eksik evrak" value={missing.length} hint="dosyada eksik belge var" href="/personel" tone="lilac" />
        <Stat label="Açık talep" value={data.counts.open_requests} hint={`${data.counts.companies} işveren`} href="/talepler" tone="plain" />
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Panel title="Yaklaşan tarihler" action={<Link href="/izinler" className="text-sm text-primary">İzinler</Link>}>
          {alerts.length === 0 ? (
            <EmptyState title="Yaklaşan tarih yok" detail="60 gün içinde biten pasaport, izin veya sözleşme bulunmuyor." />
          ) : (
            <ul className="grid gap-2">
              {alerts.slice(0, 7).map((alert) => (
                <li key={`${alert.personId}-${alert.label}`} className="flex items-center justify-between gap-3 rounded-2xl bg-muted/70 px-3 py-3">
                  <div className="min-w-0">
                    <PersonLink id={alert.personId} name={alert.personName} />
                    <p className="text-xs text-muted-foreground">{alert.label}</p>
                  </div>
                  <ExpiryBadge date={alert.date} today={data.today} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Eksik evrak" action={<Link href="/personel" className="text-sm text-primary">Dosyalar</Link>}>
          {missing.length === 0 ? (
            <p className="text-sm text-muted-foreground">Tüm personel dosyaları tamam görünüyor.</p>
          ) : (
            <ul className="grid gap-2">
              {missing.map((person) => (
                <li key={person.id} className="flex items-center justify-between gap-3 rounded-2xl bg-muted/70 px-3 py-3 text-sm">
                  <div>
                    <PersonLink id={person.id} name={person.full_name} />
                    <p className="text-xs text-muted-foreground">{person.company_name}</p>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium">{person.missing_docs} eksik</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Geciken süreçler" action={<Link href="/surecler" className="text-sm text-primary">Süreçler</Link>}>
          {overdue.length === 0 ? (
            <p className="text-sm text-muted-foreground">Geciken resmi süreç yok.</p>
          ) : (
            <ul className="grid gap-2">
              {overdue.map((process) => (
                <li key={process.id} className="rounded-2xl bg-muted/70 px-3 py-3 text-sm">
                  <p className="font-medium">{process.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {process.full_name ?? process.company_name} · {formatDate(process.due_on)} · {labelOf(PROCESS_STATUS, process.status)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="İşveren talepleri" action={<Link href="/talepler" className="text-sm text-primary">Tümü</Link>}>
          <ul className="grid gap-2">
            {data.requests
              .filter((request) => request.status !== "kapandi")
              .slice(0, 5)
              .map((request) => (
                <li key={request.id} className="flex items-start justify-between gap-3 rounded-2xl bg-muted/70 px-3 py-3 text-sm">
                  <div>
                    <p className="font-medium">{request.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{request.company_name}</p>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-1 text-xs">{labelOf(REQUEST_STATUS, request.status)}</span>
                </li>
              ))}
          </ul>
        </Panel>
      </section>
    </>
  );
}

function Stat({
  label,
  value,
  hint,
  href,
  tone,
}: {
  label: string;
  value: number;
  hint: string;
  href: string;
  tone: "mint" | "peach" | "lilac" | "plain";
}) {
  const tones = {
    mint: "bg-[linear-gradient(160deg,oklch(0.62_0.14_155),oklch(0.48_0.12_155))] text-white",
    peach: "bg-[linear-gradient(160deg,oklch(0.68_0.16_50),oklch(0.55_0.16_40))] text-white",
    lilac: "bg-[linear-gradient(160deg,oklch(0.62_0.16_295),oklch(0.48_0.16_292))] text-white",
    plain: "bg-card text-foreground shadow-sm",
  };
  return (
    <Link href={href} className={`rounded-3xl px-5 py-5 ${tones[tone]}`}>
      <p className={`text-sm ${tone === "plain" ? "text-muted-foreground" : "text-white/85"}`}>{label}</p>
      <p className="mt-3 text-4xl font-semibold tracking-tight">{value}</p>
      <p className={`mt-2 text-xs ${tone === "plain" ? "text-muted-foreground" : "text-white/80"}`}>{hint}</p>
    </Link>
  );
}

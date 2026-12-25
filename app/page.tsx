import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, ExpiryBadge, PageHeader, PersonLink, SampleNote } from "@/components/page-bits";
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
        { label: `${person.full_name} · pasaport`, date: person.passport_expires_on },
        { label: `${person.full_name} · vize`, date: person.visa_expires_on },
        { label: `${person.full_name} · oturma`, date: person.residence_expires_on },
        { label: `${person.full_name} · çalışma izni`, date: person.permit_until },
        { label: `${person.full_name} · sözleşme`, date: person.contract_until },
      ],
      data.today,
    ).map((item) => ({ ...item, personId: person.id, personName: person.full_name })),
  );
  alerts.sort((a, b) => a.days - b.days);
  const missing = data.people.filter((person) => person.missing_docs > 0);
  const overdue = data.processes.filter(
    (process) => process.status !== "tamam" && process.due_on && process.due_on < data.today,
  );

  return (
    <>
      <PageHeader
        title="Operasyon özeti"
        description="Yurt dışından gelen personelin dosya, izin, sözleşme ve resmi süreçlerini tek yerden izleyin."
      />
      <SampleNote />
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="Şirket" value={data.counts.companies} href="/sirketler" />
        <Stat label="Personel" value={data.counts.personnel} href="/personel" />
        <Stat label="Çalışan" value={data.counts.working} href="/personel?status=calisiyor" />
        <Stat label="Açık süreç" value={data.counts.open_processes} href="/surecler" />
        <Stat label="Açık talep" value={data.counts.open_requests} href="/talepler" />
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Süresi dolan ve yaklaşan tarihler</CardTitle>
          </CardHeader>
          <CardContent>
            {alerts.length === 0 ? (
              <EmptyState title="Yaklaşan tarih yok" detail="60 gün içinde biten pasaport, izin veya sözleşme bulunmuyor." />
            ) : (
              <ul className="grid gap-2">
                {alerts.slice(0, 8).map((alert) => (
                  <li key={`${alert.personId}-${alert.label}`} className="flex items-center justify-between gap-3 text-sm">
                    <PersonLink id={alert.personId} name={alert.label} />
                    <ExpiryBadge date={alert.date} today={data.today} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Eksik evrak</CardTitle>
          </CardHeader>
          <CardContent>
            {missing.length === 0 ? (
              <EmptyState title="Eksik evrak yok" detail="Tüm personel dosyaları tamam görünüyor." />
            ) : (
              <ul className="grid gap-2">
                {missing.map((person) => (
                  <li key={person.id} className="flex items-center justify-between gap-3 text-sm">
                    <PersonLink id={person.id} name={person.full_name} />
                    <span className="text-muted-foreground">{person.missing_docs} eksik</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Geciken süreçler</CardTitle>
          </CardHeader>
          <CardContent>
            {overdue.length === 0 ? (
              <p className="text-sm text-muted-foreground">Geciken resmi süreç yok.</p>
            ) : (
              <ul className="grid gap-2 text-sm">
                {overdue.map((process) => (
                  <li key={process.id}>
                    <span className="font-medium">{process.title}</span>
                    <span className="text-muted-foreground">
                      {" "}
                      · {process.full_name ?? process.company_name} · {formatDate(process.due_on)} ·{" "}
                      {labelOf(PROCESS_STATUS, process.status)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Açık işveren talepleri</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-2 text-sm">
              {data.requests
                .filter((request) => request.status !== "kapandi")
                .slice(0, 5)
                .map((request) => (
                  <li key={request.id}>
                    <span className="font-medium">{request.title}</span>
                    <span className="text-muted-foreground">
                      {" "}
                      · {request.company_name} · {labelOf(REQUEST_STATUS, request.status)}
                    </span>
                  </li>
                ))}
            </ul>
            <Link href="/talepler" className="mt-3 inline-block text-sm underline-offset-4 hover:underline">
              Tüm talepler
            </Link>
          </CardContent>
        </Card>
      </section>
    </>
  );
}

function Stat({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="rounded-xl border bg-card px-4 py-3">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </Link>
  );
}

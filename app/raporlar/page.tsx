import { Suspense } from "react";
import { io } from "next/cache";
import { EmptyState, PageHeader, SampleNote } from "@/components/page-bits";
import { reportRows } from "@/lib/queries";

export default function ReportsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Kayıtlar yükleniyor…</p>}>
      <ReportsBody />
    </Suspense>
  );
}

async function ReportsBody() {
  await io();
  const rows = await reportRows();
  return (
    <>
      <PageHeader title="Raporlar" description="Her işveren için personel, eksik evrak ve yaklaşan izin bitişleri." />
      <SampleNote />
      {rows.length === 0 ? (
        <EmptyState title="Rapor için kayıt yok" detail="Önce şirket ve personel ekleyin." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((row) => (
            <article key={row.company_name} className="rounded-3xl bg-card p-5 shadow-sm">
              <h2 className="text-base font-semibold">{row.company_name}</h2>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <Metric label="Personel" value={row.personnel} />
                <Metric label="Çalışan" value={row.working} />
                <Metric label="Eksik evrak" value={row.missing_docs} />
                <Metric label="60 günde biten izin" value={row.permits_soon} />
              </dl>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-muted/70 px-3 py-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold">{value}</dd>
    </div>
  );
}

import { Suspense } from "react";
import { io } from "next/cache";
import { EmptyState, ExpiryBadge, PageHeader, PersonLink, SampleNote } from "@/components/page-bits";
import { Badge } from "@/components/ui/badge";
import { labelOf, PERMIT_KIND, PERMIT_STATUS } from "@/lib/labels";
import { listPermits, todayIstanbul } from "@/lib/queries";

export default function PermitsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Kayıtlar yükleniyor…</p>}>
      <PermitsBody />
    </Suspense>
  );
}

async function PermitsBody() {
  await io();
  const [permits, today] = await Promise.all([listPermits(), todayIstanbul()]);
  return (
    <>
      <PageHeader title="Çalışma izinleri" description="Başvuru, onay ve yenileme tarihlerini kişi dosyasından güncelleyin." />
      <SampleNote />
      {permits.length === 0 ? (
        <EmptyState title="İzin kaydı yok" detail="Personel dosyasından ilk başvuru veya yenileme açın." />
      ) : (
        <div className="grid gap-3">
          {permits.map((permit) => (
            <article key={permit.id} className="grid gap-3 rounded-3xl bg-card p-4 shadow-sm md:grid-cols-[minmax(0,1.4fr)_9rem_13rem_12rem] md:items-center">
              <div>
                <PersonLink id={permit.personnel_id} name={permit.full_name} />
                <p className="mt-1 text-sm text-muted-foreground">{permit.company_name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Tür</p>
                <p className="text-sm">{labelOf(PERMIT_KIND, permit.kind)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Geçerlilik</p>
                <ExpiryBadge date={permit.valid_until} today={today} />
              </div>
              <div className="flex flex-wrap items-center gap-2 md:justify-end">
                <Badge variant="secondary" className="rounded-full">{labelOf(PERMIT_STATUS, permit.status)}</Badge>
                <span className="text-xs text-muted-foreground">{permit.reference_no || "Başvuru no yok"}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

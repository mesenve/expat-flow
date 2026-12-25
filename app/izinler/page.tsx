import { Suspense } from "react";
import { io } from "next/cache";
import { EmptyState, ExpiryBadge, PageHeader, PersonLink, SampleNote } from "@/components/page-bits";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
      <PageHeader
        title="Çalışma izinleri"
        description="Başvuru, onay ve yenileme tarihlerini kişi dosyasından güncelleyin."
      />
      <SampleNote />
      {permits.length === 0 ? (
        <EmptyState title="İzin kaydı yok" detail="Personel dosyasından ilk başvuru veya yenileme açın." />
      ) : (
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Personel</TableHead>
                <TableHead>Tür</TableHead>
                <TableHead>Durum</TableHead>
                <TableHead>Geçerlilik</TableHead>
                <TableHead>Başvuru no</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {permits.map((permit) => (
                <TableRow key={permit.id}>
                  <TableCell>
                    <PersonLink id={permit.personnel_id} name={permit.full_name} />
                    <div className="text-xs text-muted-foreground">{permit.company_name}</div>
                  </TableCell>
                  <TableCell>{labelOf(PERMIT_KIND, permit.kind)}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{labelOf(PERMIT_STATUS, permit.status)}</Badge>
                  </TableCell>
                  <TableCell>
                    <ExpiryBadge date={permit.valid_until} today={today} />
                  </TableCell>
                  <TableCell>{permit.reference_no || "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}

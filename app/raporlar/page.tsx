import { Suspense } from "react";
import { io } from "next/cache";
import { EmptyState, PageHeader, SampleNote } from "@/components/page-bits";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
      <PageHeader
        title="Şirket raporu"
        description="Her işveren için personel sayısı, eksik evrak ve 60 gün içinde bitecek çalışma izinleri."
      />
      <SampleNote />
      {rows.length === 0 ? (
        <EmptyState title="Rapor için kayıt yok" detail="Önce şirket ve personel ekleyin." />
      ) : (
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Şirket</TableHead>
                <TableHead>Personel</TableHead>
                <TableHead>Çalışan</TableHead>
                <TableHead>Eksik evrak</TableHead>
                <TableHead>60 günde biten izin</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.company_name}>
                  <TableCell className="font-medium">{row.company_name}</TableCell>
                  <TableCell>{row.personnel}</TableCell>
                  <TableCell>{row.working}</TableCell>
                  <TableCell>{row.missing_docs}</TableCell>
                  <TableCell>{row.permits_soon}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}

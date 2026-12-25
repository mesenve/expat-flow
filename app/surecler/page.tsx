import { Suspense } from "react";
import { io } from "next/cache";
import { ProcessDialog } from "@/components/forms";
import { StatusSelect } from "@/components/ops-client";
import { EmptyState, PageHeader, PersonLink, SampleNote } from "@/components/page-bits";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, labelOf, PROCESS_KIND, PROCESS_STATUS } from "@/lib/labels";
import { listPersonnel, listProcesses, todayIstanbul } from "@/lib/queries";

export default function ProcessesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Kayıtlar yükleniyor…</p>}>
      <ProcessesBody />
    </Suspense>
  );
}

async function ProcessesBody() {
  await io();
  const [processes, people, today] = await Promise.all([listProcesses(), listPersonnel({}), todayIstanbul()]);
  return (
    <>
      <PageHeader
        title="Resmi süreçler"
        description="Konsolosluk, çalışma izni, oturma, noter ve SGK adımlarını son tarihe göre izleyin."
        action={<ProcessDialog people={people} />}
      />
      <SampleNote />
      {processes.length === 0 ? (
        <EmptyState title="Süreç yok" detail="Yeni bir konsolosluk veya izin adımı ekleyin." />
      ) : (
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Süreç</TableHead>
                <TableHead>Personel</TableHead>
                <TableHead>Son tarih</TableHead>
                <TableHead>Durum</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {processes.map((process) => (
                <TableRow key={process.id}>
                  <TableCell>
                    <div className="font-medium">{process.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {labelOf(PROCESS_KIND, process.kind)}
                      {process.owner_note ? ` · ${process.owner_note}` : ""}
                    </div>
                  </TableCell>
                  <TableCell>
                    {process.personnel_id && process.full_name ? (
                      <PersonLink id={process.personnel_id} name={process.full_name} />
                    ) : (
                      process.company_name || "—"
                    )}
                  </TableCell>
                  <TableCell className={process.status !== "tamam" && process.due_on && process.due_on < today ? "text-destructive" : ""}>
                    {formatDate(process.due_on)}
                  </TableCell>
                  <TableCell>
                    <StatusSelect action="process.update" id={process.id} value={process.status} options={PROCESS_STATUS} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}

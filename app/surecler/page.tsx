import { Suspense } from "react";
import { io } from "next/cache";
import { ProcessDialog } from "@/components/forms";
import { StatusSelect } from "@/components/ops-client";
import { EmptyState, PageHeader, PersonLink, SampleNote } from "@/components/page-bits";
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
        <div className="grid gap-3">
          {processes.map((process) => {
            const late = process.status !== "tamam" && process.due_on && process.due_on < today;
            return (
              <article key={process.id} className="grid gap-3 rounded-3xl bg-card p-4 shadow-sm md:grid-cols-[1.4fr_1fr_8rem_10rem] md:items-center">
                <div>
                  <p className="font-medium">{process.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {labelOf(PROCESS_KIND, process.kind)}
                    {process.owner_note ? ` · ${process.owner_note}` : ""}
                  </p>
                </div>
                <div className="text-sm">
                  {process.personnel_id && process.full_name ? (
                    <PersonLink id={process.personnel_id} name={process.full_name} />
                  ) : (
                    process.company_name || "—"
                  )}
                </div>
                <p className={`text-sm ${late ? "font-medium text-destructive" : ""}`}>{formatDate(process.due_on)}</p>
                <StatusSelect action="process.update" id={process.id} value={process.status} options={PROCESS_STATUS} />
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}

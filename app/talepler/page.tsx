import { Suspense } from "react";
import { io } from "next/cache";
import { RequestDialog } from "@/components/forms";
import { StatusSelect } from "@/components/ops-client";
import { EmptyState, PageHeader, SampleNote } from "@/components/page-bits";
import { formatDate, REQUEST_STATUS } from "@/lib/labels";
import { listCompanies, listPersonnel, listRequests } from "@/lib/queries";

export default function RequestsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Kayıtlar yükleniyor…</p>}>
      <RequestsBody />
    </Suspense>
  );
}

async function RequestsBody() {
  await io();
  const [requests, companies, people] = await Promise.all([listRequests(), listCompanies(), listPersonnel({})]);
  return (
    <>
      <PageHeader
        title="İşveren talepleri"
        description="Şirketlerden gelen kadro, evrak ve yenileme taleplerini kapanana kadar takip edin."
        action={<RequestDialog companies={companies} people={people} />}
      />
      <SampleNote />
      {requests.length === 0 ? (
        <EmptyState title="Talep yok" detail="İşverenden gelen ilk talebi kaydedin." />
      ) : (
        <div className="grid gap-3">
          {requests.map((request) => (
            <article key={request.id} className="grid gap-3 rounded-3xl bg-card p-4 shadow-sm md:grid-cols-[1.5fr_1fr_7rem_10rem] md:items-center">
              <div>
                <p className="font-medium">{request.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {request.detail}
                  {request.full_name ? ` · ${request.full_name}` : ""}
                </p>
              </div>
              <p className="text-sm">{request.company_name}</p>
              <p className="text-sm">{formatDate(request.due_on)}</p>
              <StatusSelect action="request.update" id={request.id} value={request.status} options={REQUEST_STATUS} />
            </article>
          ))}
        </div>
      )}
    </>
  );
}

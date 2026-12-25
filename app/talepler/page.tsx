import { Suspense } from "react";
import { io } from "next/cache";
import { RequestDialog } from "@/components/forms";
import { StatusSelect } from "@/components/ops-client";
import { EmptyState, PageHeader, SampleNote } from "@/components/page-bits";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Talep</TableHead>
                <TableHead>Şirket</TableHead>
                <TableHead>Son tarih</TableHead>
                <TableHead>Durum</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    <div className="font-medium">{request.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {request.detail}
                      {request.full_name ? ` · ${request.full_name}` : ""}
                    </div>
                  </TableCell>
                  <TableCell>{request.company_name}</TableCell>
                  <TableCell>{formatDate(request.due_on)}</TableCell>
                  <TableCell>
                    <StatusSelect action="request.update" id={request.id} value={request.status} options={REQUEST_STATUS} />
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

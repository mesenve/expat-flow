import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import {
  ContractDialog,
  NoteForm,
  PermitDialog,
  PermitEditor,
  PersonEditor,
} from "@/components/forms";
import { PersonAvatar } from "@/components/person-avatar";
import { ExpiryBadge, PageHeader } from "@/components/page-bits";
import { StatusSelect } from "@/components/ops-client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CONTRACT_STATUS,
  DOCUMENT_STATUS,
  formatDate,
  labelOf,
  PERMIT_KIND,
  PERMIT_STATUS,
  PERSONNEL_STATUS,
  PROCESS_KIND,
  PROCESS_STATUS,
} from "@/lib/labels";
import { getPersonnel, todayIstanbul } from "@/lib/queries";

export default function PersonnelDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Kayıtlar yükleniyor…</p>}>
      <PersonnelDetailBody params={params} />
    </Suspense>
  );
}

async function PersonnelDetailBody({ params }: { params: Promise<{ id: string }> }) {
  await io();
  const { id } = await params;
  const personnelId = Number(id);
  if (!Number.isInteger(personnelId)) notFound();
  const [file, today] = await Promise.all([getPersonnel(personnelId), todayIstanbul()]);
  if (!file) notFound();
  const { person, documents, permits, contracts, processes, notes } = file;

  return (
    <>
      <div className="mb-2 flex items-center gap-3">
        <PersonAvatar name={person.full_name} size="lg" />
        <PageHeader
          title={person.full_name}
          description={`${person.company_name} · ${person.nationality} · ${person.passport_no}`}
          action={<Badge variant="outline">{labelOf(PERSONNEL_STATUS, person.status)}</Badge>}
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Özlük ve süreler</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <dl className="grid gap-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Pasaport</dt>
                  <dd>
                    <ExpiryBadge date={person.passport_expires_on} today={today} />
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Vize</dt>
                  <dd>
                    <ExpiryBadge date={person.visa_expires_on} today={today} />
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Oturma</dt>
                  <dd>
                    <ExpiryBadge date={person.residence_expires_on} today={today} />
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Geliş</dt>
                  <dd>{formatDate(person.arrival_on)}</dd>
                </div>
              </dl>
              <PersonEditor person={person} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Evrak kontrol listesi</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              {documents.map((document) => (
                <div key={document.id} className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[1fr_10rem] sm:items-center">
                  <div>
                    <p className="text-sm font-medium">{document.label}</p>
                    {document.note ? <p className="text-xs text-muted-foreground">{document.note}</p> : null}
                  </div>
                  <StatusSelect action="document.set" id={document.id} value={document.status} options={DOCUMENT_STATUS} />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Çalışma izinleri</CardTitle>
              <PermitDialog personnelId={person.id} />
            </CardHeader>
            <CardContent className="grid gap-3">
              {permits.length === 0 ? <p className="text-sm text-muted-foreground">Henüz izin dosyası yok.</p> : null}
              {permits.map((permit) => (
                <div key={permit.id} className="grid gap-2">
                  <p className="text-sm">
                    {labelOf(PERMIT_KIND, permit.kind)} · {labelOf(PERMIT_STATUS, permit.status)}
                  </p>
                  <PermitEditor permit={permit} />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Sözleşmeler</CardTitle>
              <ContractDialog personnelId={person.id} />
            </CardHeader>
            <CardContent className="grid gap-2 text-sm">
              {contracts.length === 0 ? <p className="text-muted-foreground">Sözleşme kaydı yok.</p> : null}
              {contracts.map((contract) => (
                <div key={contract.id} className="rounded-lg border p-3">
                  <p className="font-medium">
                    {formatDate(contract.starts_on)} – {formatDate(contract.ends_on)}
                  </p>
                  <p className="text-muted-foreground">
                    {labelOf(CONTRACT_STATUS, contract.status)} · {contract.salary_note || "Ücret notu yok"}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Resmi süreçler</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm">
              {processes.length === 0 ? <p className="text-muted-foreground">Bu dosyaya bağlı süreç yok.</p> : null}
              {processes.map((process) => (
                <div key={process.id} className="rounded-lg border p-3">
                  <p className="font-medium">{process.title}</p>
                  <p className="text-muted-foreground">
                    {labelOf(PROCESS_KIND, process.kind)} · {labelOf(PROCESS_STATUS, process.status)} · {formatDate(process.due_on)}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Takip notları</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <NoteForm personnelId={person.id} />
              {notes.length === 0 ? <p className="text-sm text-muted-foreground">Henüz not yok.</p> : null}
              {notes.map((note) => (
                <div key={note.id} className="rounded-lg bg-muted px-3 py-2 text-sm">
                  <p>{note.body}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{note.created_at.slice(0, 16).replace("T", " ")}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

import { Suspense } from "react";
import { io } from "next/cache";
import { PersonnelDialog } from "@/components/forms";
import { EmptyState, ExpiryBadge, PageHeader, PersonLink, SampleNote } from "@/components/page-bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { labelOf, PERSONNEL_STATUS } from "@/lib/labels";
import { listCompanies, listPersonnel, todayIstanbul } from "@/lib/queries";

export default function PersonnelPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; company?: string }>;
}) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Kayıtlar yükleniyor…</p>}>
      <PersonnelBody searchParams={searchParams} />
    </Suspense>
  );
}

async function PersonnelBody({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; company?: string }>;
}) {
  await io();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const status = typeof params.status === "string" ? params.status : "";
  const companyId = typeof params.company === "string" ? Number(params.company) : undefined;
  const [people, companies, today] = await Promise.all([
    listPersonnel({
      q: q || undefined,
      status: status || undefined,
      companyId: companyId && Number.isInteger(companyId) ? companyId : undefined,
    }),
    listCompanies(),
    todayIstanbul(),
  ]);

  return (
    <>
      <PageHeader
        title="Personel dosyaları"
        description="Pasaport, izin, sözleşme ve evrak durumunu kişi bazında takip edin."
        action={<PersonnelDialog companies={companies} />}
      />
      <SampleNote />
      <form className="mb-4 grid gap-2 sm:grid-cols-4" method="get">
        <Input name="q" placeholder="Ad, uyruk veya pasaport" defaultValue={q} />
        <select name="status" defaultValue={status} className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm">
          <option value="">Tüm durumlar</option>
          {Object.entries(PERSONNEL_STATUS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <select
          name="company"
          defaultValue={companyId ? String(companyId) : ""}
          className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm"
        >
          <option value="">Tüm şirketler</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
        <Button type="submit" variant="outline">
          Filtrele
        </Button>
      </form>
      {people.length === 0 ? (
        <EmptyState title="Personel bulunamadı" detail="Filtreyi değiştirin veya yeni bir dosya açın." />
      ) : (
        <>
        <div className="grid gap-3 md:hidden">
          {people.map((person) => (
            <article key={person.id} className="rounded-xl border bg-card p-4">
              <PersonLink id={person.id} name={person.full_name} />
              <p className="mt-1 text-sm text-muted-foreground">
                {person.company_name} · {person.nationality}
              </p>
              <p className="mt-2 text-sm">{labelOf(PERSONNEL_STATUS, person.status)}</p>
              <div className="mt-2 grid gap-1 text-sm">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="text-muted-foreground">Pasaport</span>
                  <ExpiryBadge date={person.passport_expires_on} today={today} />
                </p>
                <p className="flex flex-wrap items-center gap-2">
                  <span className="text-muted-foreground">Çalışma izni</span>
                  <ExpiryBadge date={person.permit_until} today={today} />
                </p>
              </div>
              <p className="mt-2 text-sm">{person.missing_docs === 0 ? "Evrak tamam" : `${person.missing_docs} eksik evrak`}</p>
            </article>
          ))}
        </div>
        <div className="hidden rounded-xl border bg-card md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Personel</TableHead>
                <TableHead>Şirket</TableHead>
                <TableHead>Durum</TableHead>
                <TableHead>Pasaport</TableHead>
                <TableHead>İzin</TableHead>
                <TableHead>Evrak</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {people.map((person) => (
                <TableRow key={person.id}>
                  <TableCell>
                    <PersonLink id={person.id} name={person.full_name} />
                    <div className="text-xs text-muted-foreground">
                      {person.nationality} · {person.job_title || "Görev yok"}
                    </div>
                  </TableCell>
                  <TableCell>{person.company_name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{labelOf(PERSONNEL_STATUS, person.status)}</Badge>
                  </TableCell>
                  <TableCell>
                    <ExpiryBadge date={person.passport_expires_on} today={today} />
                  </TableCell>
                  <TableCell>
                    <ExpiryBadge date={person.permit_until} today={today} />
                  </TableCell>
                  <TableCell>{person.missing_docs === 0 ? "Tamam" : `${person.missing_docs} eksik`}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        </>
      )}
    </>
  );
}

import { Suspense } from "react";
import { io } from "next/cache";
import { PersonnelDialog } from "@/components/forms";
import { EmptyState, ExpiryBadge, PageHeader, PersonLink } from "@/components/page-bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PersonAvatar } from "@/components/person-avatar";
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
        title="Personel"
        description="Her dosyada pasaport, izin ve evrak durumunu birlikte görün."
        action={<PersonnelDialog companies={companies} />}
      />
      <form className="mb-4 grid gap-2 rounded-3xl bg-card p-3 shadow-sm sm:grid-cols-[1.4fr_1fr_1fr_auto]" method="get">
        <Input name="q" placeholder="Ad, uyruk veya pasaport" defaultValue={q} className="h-10 rounded-2xl bg-muted/60" />
        <select name="status" defaultValue={status} className="h-10 rounded-2xl border-0 bg-muted/60 px-3 text-sm">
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
          className="h-10 rounded-2xl border-0 bg-muted/60 px-3 text-sm"
        >
          <option value="">Tüm şirketler</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
        <Button type="submit" className="h-10 rounded-2xl px-4">
          Filtrele
        </Button>
      </form>
      {people.length === 0 ? (
        <EmptyState title="Personel bulunamadı" detail="Filtreyi değiştirin veya yeni bir dosya açın." />
      ) : (
        <div className="grid gap-3">
          {people.map((person) => (
            <article key={person.id} className="grid gap-3 rounded-3xl bg-card p-4 shadow-sm md:grid-cols-[minmax(0,1.4fr)_11rem_13rem_12rem] md:items-center">
              <div className="flex items-center gap-3">
                <PersonAvatar name={person.full_name} />
                <div>
                  <PersonLink id={person.id} name={person.full_name} />
                  <p className="mt-1 text-sm text-muted-foreground">
                    {person.company_name} · {person.nationality}
                  </p>
                </div>
              </div>
              <div className="text-sm">
                <p className="text-xs text-muted-foreground">Pasaport</p>
                <ExpiryBadge date={person.passport_expires_on} today={today} />
              </div>
              <div className="text-sm">
                <p className="text-xs text-muted-foreground">Çalışma izni</p>
                <ExpiryBadge date={person.permit_until} today={today} />
              </div>
              <div className="flex flex-wrap items-center gap-2 md:justify-end">
                <Badge variant="secondary" className="rounded-full">{labelOf(PERSONNEL_STATUS, person.status)}</Badge>
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs">
                  {person.missing_docs === 0 ? "Evrak tamam" : `${person.missing_docs} eksik`}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

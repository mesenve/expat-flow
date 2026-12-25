import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { PersonnelDialog } from "@/components/forms";
import { OriginStory } from "@/components/origin-story";
import { EmptyState, ExpiryBadge, PageHeader, PersonLink } from "@/components/page-bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PersonAvatar } from "@/components/person-avatar";
import { labelOf, PERSONNEL_STATUS } from "@/lib/labels";
import { listCompanies, listPersonnel, todayIstanbul } from "@/lib/queries";

type PersonnelQuery = { q?: string; status?: string; company?: string; gorunum?: string };

export default function PersonnelPage({ searchParams }: { searchParams: Promise<PersonnelQuery> }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Kayıtlar yükleniyor…</p>}>
      <PersonnelBody searchParams={searchParams} />
    </Suspense>
  );
}

async function PersonnelBody({ searchParams }: { searchParams: Promise<PersonnelQuery> }) {
  await io();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const status = typeof params.status === "string" ? params.status : "";
  const companyId = typeof params.company === "string" ? Number(params.company) : undefined;
  const mapView = params.gorunum === "harita";
  const [people, companies, today] = await Promise.all([
    listPersonnel({
      q: q || undefined,
      status: status || undefined,
      companyId: companyId && Number.isInteger(companyId) ? companyId : undefined,
    }),
    listCompanies(),
    todayIstanbul(),
  ]);
  const listHref = personnelHref({ q, status, company: companyId });
  const mapHref = personnelHref({ q, status, company: companyId, map: true });

  return (
    <>
      <PageHeader
        title="Personel"
        description="Aynı kayıtları liste veya harita olarak görün. Haritada bir ülkeye dokununca o kişilerin hikayesi açılır."
        action={<PersonnelDialog companies={companies} />}
      />
      <div className="mb-3 flex flex-wrap gap-2">
        <Link
          href={listHref}
          className={`rounded-full px-3 py-1.5 text-sm ${mapView ? "bg-white text-[#262625] ring-1 ring-black/10" : "bg-[#262625] text-white"}`}
        >
          Liste
        </Link>
        <Link
          href={mapHref}
          className={`rounded-full px-3 py-1.5 text-sm ${mapView ? "bg-[#262625] text-white" : "bg-white text-[#262625] ring-1 ring-black/10"}`}
        >
          Harita
        </Link>
      </div>
      <form className="mb-4 grid gap-2 rounded-3xl bg-card p-3 shadow-sm sm:grid-cols-[1.4fr_1fr_1fr_auto]" method="get">
        {mapView ? <input type="hidden" name="gorunum" value="harita" /> : null}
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
      ) : mapView ? (
        <OriginStory people={people} today={today} showStatusFilters={false} />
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

function personnelHref({ q, status, company, map }: { q: string; status: string; company?: number; map?: boolean }) {
  const search = new URLSearchParams();
  if (q) search.set("q", q);
  if (status) search.set("status", status);
  if (company && Number.isInteger(company)) search.set("company", String(company));
  if (map) search.set("gorunum", "harita");
  const query = search.toString();
  return query ? `/personel?${query}` : "/personel";
}

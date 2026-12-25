import { Suspense } from "react";
import { io } from "next/cache";
import Link from "next/link";
import { CompanyDialog } from "@/components/forms";
import { EmptyState, PageHeader } from "@/components/page-bits";
import { BrandMark } from "@/components/person-avatar";
import { listCompanies } from "@/lib/queries";

export default function CompaniesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Kayıtlar yükleniyor…</p>}>
      <CompaniesBody />
    </Suspense>
  );
}

async function CompaniesBody() {
  await io();
  const companies = await listCompanies();
  return (
    <>
      <PageHeader
        title="İşveren şirketler"
        description="Yabancı personel talebi gelen şirketler ve iletişim kişileri."
        action={<CompanyDialog />}
      />
      {companies.length === 0 ? (
        <EmptyState title="Şirket yok" detail="İlk işvereni ekleyerek personel dosyası açabilirsiniz." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {companies.map((company) => (
            <article key={company.id} className="rounded-3xl bg-card p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <BrandMark name={company.name} />
                  <h2 className="text-base font-semibold">{company.name}</h2>
                </div>
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs">{company.city || "Şehir yok"}</span>
              </div>
              <p className="mt-3 text-sm">{company.contact_name || "İrtibat yok"}</p>
              <p className="text-sm text-muted-foreground">{company.contact_phone || "Telefon yok"}</p>
              <p className="text-sm text-muted-foreground">{company.contact_email || "E-posta yok"}</p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{company.notes}</p>
              <Link href={`/personel?company=${company.id}`} className="mt-4 inline-flex rounded-full bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground">
                {company.personnel_count} personel
              </Link>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

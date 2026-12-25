import { Suspense } from "react";
import { io } from "next/cache";
import Link from "next/link";
import { CompanyDialog } from "@/components/forms";
import { EmptyState, PageHeader, SampleNote } from "@/components/page-bits";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
      <SampleNote />
      {companies.length === 0 ? (
        <EmptyState title="Şirket yok" detail="İlk işvereni ekleyerek personel dosyası açabilirsiniz." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {companies.map((company) => (
            <Card key={company.id}>
              <CardHeader>
                <CardTitle>{company.name}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-1 text-sm">
                <p>{company.city || "Şehir yok"}</p>
                <p>
                  {company.contact_name || "İrtibat yok"} · {company.contact_phone || "Telefon yok"}
                </p>
                <p className="text-muted-foreground">{company.contact_email || "E-posta yok"}</p>
                <p className="text-muted-foreground">{company.notes}</p>
                <Link href={`/personel?company=${company.id}`} className="mt-2 underline-offset-4 hover:underline">
                  {company.personnel_count} personel
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

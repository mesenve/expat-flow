import { Suspense } from "react";
import { io } from "next/cache";
import { OriginStory } from "@/components/origin-story";
import { PageHeader } from "@/components/page-bits";
import { originPeople, todayIstanbul } from "@/lib/queries";

export default function MapPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Kayıtlar yükleniyor…</p>}>
      <MapBody />
    </Suspense>
  );
}

async function MapBody() {
  await io();
  const [people, today] = await Promise.all([originPeople(), todayIstanbul()]);
  return (
    <>
      <PageHeader
        title="Nereden geldiler"
        description="Hangi ülkeden hangi personelin geldiğini haritada izleyin. Bir ülkeye dokununca o kişinin hikayesi açılır."
      />
      {people.length === 0 ? (
        <p className="rounded-2xl bg-white px-4 py-10 text-center text-sm text-muted-foreground ring-1 ring-black/5">
          Harita için önce bir personel dosyası açın.
        </p>
      ) : (
        <OriginStory people={people} today={today} />
      )}
    </>
  );
}

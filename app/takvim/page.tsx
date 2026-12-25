import { Suspense } from "react";
import { io } from "next/cache";
import { calendarBars, PlanCalendar } from "@/components/plan-calendar";
import { PageHeader } from "@/components/page-bits";
import { calendarBoard } from "@/lib/queries";

export default function CalendarPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Kayıtlar yükleniyor…</p>}>
      <CalendarBody />
    </Suspense>
  );
}

async function CalendarBody() {
  await io();
  const data = await calendarBoard();
  return (
    <>
      <PageHeader title="Takvim" description="Sözleşme, çalışma izni ve süreç tarihlerini kişi satırında izleyin." />
      <PlanCalendar today={data.today} people={data.people} bars={calendarBars(data)} />
    </>
  );
}

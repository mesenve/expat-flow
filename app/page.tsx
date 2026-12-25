import { Suspense } from "react";
import { io } from "next/cache";
import { HomeDashboard } from "@/components/home-dashboard";
import { collectExpiries } from "@/lib/alerts";
import { formatDate, labelOf, PERSONNEL_STATUS, REQUEST_STATUS } from "@/lib/labels";
import { dashboard } from "@/lib/queries";

export default function HomePage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Kayıtlar yükleniyor…</p>}>
      <HomeBody />
    </Suspense>
  );
}

async function HomeBody() {
  await io();
  const data = await dashboard();
  const alerts = data.people.flatMap((person) =>
    collectExpiries(
      [
        { label: "Pasaport", date: person.passport_expires_on },
        { label: "Vize", date: person.visa_expires_on },
        { label: "Oturma", date: person.residence_expires_on },
        { label: "Çalışma izni", date: person.permit_until },
        { label: "Sözleşme", date: person.contract_until },
      ],
      data.today,
    ).map((item) => ({ ...item, personId: person.id, personName: person.full_name })),
  );
  const missing = data.people.filter((person) => person.missing_docs > 0);
  const overdue = data.processes.filter(
    (process) => process.status !== "tamam" && process.due_on && process.due_on < data.today,
  );
  const completeDocs = data.people.filter((person) => person.missing_docs === 0).length;
  const health = data.people.length === 0 ? 0 : Math.round((completeDocs / data.people.length) * 100);
  const openCount = overdue.length + missing.length + data.requests.filter((request) => request.status !== "kapandi").length;
  const days = Array.from({ length: 21 }, (_, index) => {
    const iso = addDays(data.today, index);
    const items = [
      ...alerts.filter((alert) => alert.date === iso).map((alert) => `${alert.label} · ${alert.personName}`),
      ...data.processes
        .filter((process) => process.status !== "tamam" && process.due_on === iso)
        .map((process) => `Süreç · ${process.title}`),
      ...data.requests
        .filter((request) => request.status !== "kapandi" && request.due_on === iso)
        .map((request) => `Talep · ${request.title}`),
    ];
    return {
      iso,
      label: new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`)),
      count: items.length,
      items,
    };
  });
  const statuses = Object.keys(PERSONNEL_STATUS).flatMap((status) => {
    const count = data.people.filter((person) => person.status === status).length;
    return count ? [{ label: labelOf(PERSONNEL_STATUS, status), count }] : [];
  });
  const priorities = [
    ...overdue.map((process) => ({
      key: `p-${process.id}`,
      title: process.title,
      meta: `${process.full_name ?? process.company_name ?? "Süreç"} · ${formatDate(process.due_on)}`,
      href: "/surecler",
      tone: "Gecikti",
      personName: process.full_name ?? undefined,
    })),
    ...missing.slice(0, 3).map((person) => ({
      key: `m-${person.id}`,
      title: `${person.full_name} evrakları`,
      meta: `${person.company_name} · ${person.missing_docs} eksik`,
      href: `/personel/${person.id}`,
      tone: "Eksik",
      personName: person.full_name,
    })),
    ...data.requests
      .filter((request) => request.status !== "kapandi")
      .slice(0, 2)
      .map((request) => ({
        key: `r-${request.id}`,
        title: request.title,
        meta: `${request.company_name} · ${labelOf(REQUEST_STATUS, request.status)}`,
        href: "/talepler",
        tone: "Talep",
        personName: request.full_name ?? undefined,
      })),
  ].slice(0, 4);
  const employers = data.people.reduce<{ name: string; count: number }[]>((rows, person) => {
    const row = rows.find((item) => item.name === person.company_name);
    if (row) row.count += 1;
    else rows.push({ name: person.company_name, count: 1 });
    return rows;
  }, []);

  return (
    <>
      <HomeDashboard
        headline={openCount === 0 ? "Bugün takip isteyen iş yok" : `Bugün ${openCount} iş takip istiyor`}
        health={health}
        personnel={data.counts.personnel}
        working={data.counts.working}
        companies={data.counts.companies}
        openProcesses={data.counts.open_processes}
        openRequests={data.counts.open_requests}
        missing={missing.length}
        countries={new Set(data.people.map((person) => person.nationality)).size}
        days={days}
        slices={statuses}
        priorities={priorities}
        employers={employers}
      />
    </>
  );
}

function addDays(iso: string, amount: number) {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

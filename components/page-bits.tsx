import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { expiryLevel } from "@/lib/alerts";
import { formatDate } from "@/lib/labels";

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function SampleNote() {
  return (
    <p className="mb-5 inline-flex rounded-full bg-white/80 px-3 py-1.5 text-xs text-muted-foreground shadow-sm">
      İlk kayıtlar örnek veridir. Pasaport numaraları yer tutucudur.
    </p>
  );
}

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-3xl bg-card px-4 py-12 text-center shadow-sm">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl bg-card p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function ExpiryBadge({ date, today }: { date: string | null; today: string }) {
  const level = expiryLevel(date, today);
  if (!date) return <span className="text-muted-foreground">—</span>;
  if (!level) return <span className="text-sm">{formatDate(date)}</span>;
  return (
    <Badge variant={level === "doldu" ? "destructive" : "secondary"} className="h-6 rounded-full px-2.5">
      {formatDate(date)} · {level === "doldu" ? "süresi doldu" : "yaklaşıyor"}
    </Badge>
  );
}

export function PersonLink({ id, name }: { id: number; name: string }) {
  return (
    <Link href={`/personel/${id}`} className="font-medium underline-offset-4 hover:underline">
      {name}
    </Link>
  );
}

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
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function SampleNote() {
  return (
    <p className="mb-4 rounded-lg border border-dashed bg-card px-3 py-2 text-sm text-muted-foreground">
      Ekrandaki ilk kayıtlar örnek veridir. Pasaport numaraları yer tutucudur; gerçek özlük belgesi bu sisteme yüklenmez.
    </p>
  );
}

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-xl border bg-card px-4 py-10 text-center">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
    </div>
  );
}

export function ExpiryBadge({ date, today }: { date: string | null; today: string }) {
  const level = expiryLevel(date, today);
  if (!date) return <span className="text-muted-foreground">—</span>;
  if (!level) return <span>{formatDate(date)}</span>;
  return (
    <Badge variant={level === "doldu" ? "destructive" : "secondary"}>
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

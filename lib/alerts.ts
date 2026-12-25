export type AlertLevel = "doldu" | "yaklasiyor";

export type DatedItem = {
  label: string;
  date: string | null;
};

const DAY = 86_400_000;

export function daysUntil(date: string, today: string): number {
  const end = Date.parse(`${date}T00:00:00Z`);
  const start = Date.parse(`${today}T00:00:00Z`);
  return Math.round((end - start) / DAY);
}

export function expiryLevel(date: string | null, today: string, windowDays = 60): AlertLevel | null {
  if (!date) return null;
  const days = daysUntil(date.slice(0, 10), today);
  if (days < 0) return "doldu";
  if (days <= windowDays) return "yaklasiyor";
  return null;
}

export function collectExpiries(items: DatedItem[], today: string, windowDays = 60) {
  return items.flatMap((item) => {
    const level = expiryLevel(item.date, today, windowDays);
    if (!level || !item.date) return [];
    return [{ label: item.label, date: item.date.slice(0, 10), level, days: daysUntil(item.date.slice(0, 10), today) }];
  });
}

export function documentGap(statuses: string[]): number {
  return statuses.filter((status) => status !== "tamam").length;
}

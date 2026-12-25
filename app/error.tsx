"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rounded-xl border bg-card p-6">
      <h1 className="text-lg font-semibold">Kayıtlar açılamadı</h1>
      <p className="mt-2 text-sm text-muted-foreground">Bağlantıyı kontrol edip yeniden deneyin.</p>
      <button type="button" className="mt-4 rounded-lg border px-3 py-1.5 text-sm" onClick={reset}>
        Yeniden dene
      </button>
    </div>
  );
}

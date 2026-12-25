import Link from "next/link";

export default function NotFound() {
  return (
    <div className="rounded-xl border bg-card p-6">
      <h1 className="text-lg font-semibold">Kayıt bulunamadı</h1>
      <p className="mt-2 text-sm text-muted-foreground">Bu personel dosyası yok veya silinmiş.</p>
      <Link href="/personel" className="mt-4 inline-block text-sm underline-offset-4 hover:underline">
        Personel listesine dön
      </Link>
    </div>
  );
}

export const PERSONNEL_STATUS = {
  aday: "Aday",
  basvuru: "Başvuru",
  calisiyor: "Çalışıyor",
  izinli: "İzinli",
  ayrildi: "Ayrıldı",
} as const;

export const DOCUMENT_STATUS = {
  eksik: "Eksik",
  bekleniyor: "Bekleniyor",
  tamam: "Tamam",
} as const;

export const PERMIT_KIND = {
  ilk: "İlk başvuru",
  yenileme: "Yenileme",
  transfer: "Transfer",
} as const;

export const PERMIT_STATUS = {
  hazirlik: "Hazırlık",
  basvuruldu: "Başvuruldu",
  onaylandi: "Onaylandı",
  reddedildi: "Reddedildi",
  suresi_doldu: "Süresi doldu",
} as const;

export const CONTRACT_STATUS = {
  taslak: "Taslak",
  aktif: "Aktif",
  bitti: "Bitti",
} as const;

export const PROCESS_KIND = {
  konsolosluk: "Konsolosluk",
  calisma_izni: "Çalışma izni",
  oturma: "Oturma izni",
  noter: "Noter",
  sgk: "SGK",
  diger: "Diğer",
} as const;

export const PROCESS_STATUS = {
  acik: "Açık",
  bekliyor: "Bekliyor",
  tamam: "Tamam",
} as const;

export const REQUEST_STATUS = {
  acik: "Açık",
  islemde: "İşlemde",
  kapandi: "Kapandı",
} as const;

export const DOCUMENT_KINDS = [
  ["pasaport", "Pasaport"],
  ["diploma", "Diploma veya denklik"],
  ["adli_sicil", "Adli sicil"],
  ["saglik", "Sağlık raporu"],
  ["fotograf", "Biyometrik fotoğraf"],
  ["sozlesme", "İş sözleşmesi"],
] as const;

export function labelOf(map: Record<string, string>, key: string): string {
  return map[key] ?? key;
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const iso = typeof value === "string" ? value.slice(0, 10) : value.toISOString().slice(0, 10);
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return "—";
  return `${d}.${m}.${y}`;
}

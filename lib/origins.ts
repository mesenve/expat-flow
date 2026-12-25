const ids: Record<string, string> = {
  rusya: "643",
  gana: "288",
  lübnan: "422",
  lubnan: "422",
  polonya: "616",
  çin: "156",
  cin: "156",
  türkiye: "792",
  turkiye: "792",
  ukrayna: "804",
  özbekistan: "860",
  ozbekistan: "860",
  türkmenistan: "795",
  turkmenistan: "795",
  azerbaycan: "031",
  suriye: "760",
  iran: "364",
  irak: "368",
  afganistan: "004",
  pakistan: "586",
  hindistan: "356",
  bangladeş: "050",
  banglades: "050",
  endonezya: "360",
  filipinler: "608",
  mısır: "818",
  misir: "818",
  fas: "504",
  tunus: "788",
  cezayir: "012",
  nijerya: "566",
  kenya: "404",
  etiyopya: "231",
  romanya: "642",
  bulgaristan: "100",
  moldova: "498",
  gürcistan: "268",
  gurcistan: "268",
  kazakistan: "398",
  kırgızistan: "417",
  kirgizistan: "417",
  almanya: "276",
  fransa: "250",
  italya: "380",
  ispanya: "724",
  ingiltere: "826",
  "birleşik krallık": "826",
  abd: "840",
  amerika: "840",
  kanada: "124",
  brezilya: "076",
  japonya: "392",
  "güney kore": "410",
  vietnam: "704",
  tayland: "764",
};

export function countryId(nationality: string | null | undefined) {
  if (!nationality) return null;
  const key = nationality.trim().toLocaleLowerCase("tr-TR");
  return ids[key] ?? null;
}

export function originSentence(input: {
  fullName: string;
  companyName: string;
  jobTitle: string;
  statusLabel: string;
  arrival: string | null;
  passportExpired: boolean;
}) {
  const arrival = input.arrival ? `Türkiye'ye varışı ${input.arrival}.` : "Varış tarihi henüz yazılmadı.";
  const passport = input.passportExpired ? " Pasaportunun süresi dolmuş." : "";
  const job = input.jobTitle ? `${input.jobTitle} olarak` : "bu işveren için";
  return `${input.fullName}, ${input.companyName} için ${job} geldi. ${arrival} Dosya durumu: ${input.statusLabel}.${passport}`;
}

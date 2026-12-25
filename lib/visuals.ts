const people: Record<string, string> = {
  "Elena Petrova": "/people/elena.jpg",
  "Kwame Mensah": "/people/kwame.jpg",
  "Lina Haddad": "/people/lina.jpg",
  "Tomasz Nowak": "/people/tomasz.jpg",
  "Mei Chen": "/people/mei.jpg",
};

const brands: Record<string, string> = {
  "Marmara Gıda A.Ş.": "/brands/marmara.jpg",
  "Ege Tekstil Ltd.": "/brands/ege.jpg",
  "Anadolu Lojistik A.Ş.": "/brands/anadolu.jpg",
};

export function personPhoto(name: string | null | undefined) {
  if (!name) return null;
  return people[name] ?? null;
}

export function brandMark(name: string | null | undefined) {
  if (!name) return null;
  return brands[name] ?? null;
}

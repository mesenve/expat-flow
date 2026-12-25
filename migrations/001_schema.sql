create table companies (
  id bigint generated always as identity primary key,
  name text not null,
  city text not null default '',
  contact_name text not null default '',
  contact_phone text not null default '',
  contact_email text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  constraint companies_name_len check (char_length(name) between 1 and 160)
);

create table personnel (
  id bigint generated always as identity primary key,
  company_id bigint not null references companies (id),
  full_name text not null,
  nationality text not null,
  passport_no text not null,
  passport_expires_on date,
  birth_date date,
  job_title text not null default '',
  status text not null default 'aday',
  visa_type text not null default '',
  visa_expires_on date,
  residence_expires_on date,
  arrival_on date,
  phone text not null default '',
  email text not null default '',
  created_at timestamptz not null default now(),
  constraint personnel_status check (status in ('aday', 'basvuru', 'calisiyor', 'izinli', 'ayrildi')),
  constraint personnel_name_len check (char_length(full_name) between 1 and 160),
  constraint personnel_passport_len check (char_length(passport_no) between 1 and 40)
);

create table documents (
  id bigint generated always as identity primary key,
  personnel_id bigint not null references personnel (id) on delete cascade,
  kind text not null,
  label text not null,
  status text not null default 'eksik',
  expires_on date,
  note text not null default '',
  constraint documents_status check (status in ('eksik', 'bekleniyor', 'tamam')),
  constraint documents_kind_unique unique (personnel_id, kind)
);

create table work_permits (
  id bigint generated always as identity primary key,
  personnel_id bigint not null references personnel (id) on delete cascade,
  kind text not null,
  status text not null default 'hazirlik',
  applied_on date,
  decided_on date,
  valid_until date,
  reference_no text not null default '',
  note text not null default '',
  created_at timestamptz not null default now(),
  constraint work_permits_kind check (kind in ('ilk', 'yenileme', 'transfer')),
  constraint work_permits_status check (status in ('hazirlik', 'basvuruldu', 'onaylandi', 'reddedildi', 'suresi_doldu'))
);

create table contracts (
  id bigint generated always as identity primary key,
  personnel_id bigint not null references personnel (id) on delete cascade,
  starts_on date not null,
  ends_on date not null,
  salary_note text not null default '',
  status text not null default 'aktif',
  note text not null default '',
  constraint contracts_status check (status in ('taslak', 'aktif', 'bitti')),
  constraint contracts_dates check (ends_on >= starts_on)
);

create table processes (
  id bigint generated always as identity primary key,
  personnel_id bigint references personnel (id) on delete cascade,
  company_id bigint references companies (id),
  title text not null,
  kind text not null,
  status text not null default 'acik',
  due_on date,
  owner_note text not null default '',
  created_at timestamptz not null default now(),
  constraint processes_kind check (kind in ('konsolosluk', 'calisma_izni', 'oturma', 'noter', 'sgk', 'diger')),
  constraint processes_status check (status in ('acik', 'bekliyor', 'tamam')),
  constraint processes_title_len check (char_length(title) between 1 and 200)
);

create table requests (
  id bigint generated always as identity primary key,
  company_id bigint not null references companies (id),
  personnel_id bigint references personnel (id) on delete set null,
  title text not null,
  detail text not null default '',
  status text not null default 'acik',
  due_on date,
  created_at timestamptz not null default now(),
  constraint requests_status check (status in ('acik', 'islemde', 'kapandi')),
  constraint requests_title_len check (char_length(title) between 1 and 200)
);

create table notes (
  id bigint generated always as identity primary key,
  personnel_id bigint references personnel (id) on delete cascade,
  company_id bigint references companies (id),
  body text not null,
  created_at timestamptz not null default now(),
  constraint notes_body_len check (char_length(body) between 1 and 2000)
);

create index personnel_company_id_idx on personnel (company_id);
create index documents_personnel_id_idx on documents (personnel_id);
create index work_permits_personnel_id_idx on work_permits (personnel_id);
create index work_permits_valid_until_idx on work_permits (valid_until);
create index contracts_personnel_id_idx on contracts (personnel_id);
create index contracts_ends_on_idx on contracts (ends_on);
create index processes_personnel_id_idx on processes (personnel_id);
create index processes_company_id_idx on processes (company_id);
create index processes_due_on_idx on processes (due_on);
create index requests_company_id_idx on requests (company_id);
create index requests_personnel_id_idx on requests (personnel_id);
create index notes_personnel_id_idx on notes (personnel_id);
create index notes_company_id_idx on notes (company_id);

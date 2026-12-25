import "server-only";

import { sql } from "@/lib/db";

export type Company = {
  id: number;
  name: string;
  city: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  notes: string;
  personnel_count: number;
};

export type PersonnelRow = {
  id: number;
  company_id: number;
  company_name: string;
  full_name: string;
  nationality: string;
  passport_no: string;
  passport_expires_on: string | null;
  job_title: string;
  status: string;
  visa_expires_on: string | null;
  residence_expires_on: string | null;
  missing_docs: number;
  permit_until: string | null;
  contract_until: string | null;
};

const TODAY = `(now() at time zone 'Europe/Istanbul')::date`;

export async function todayIstanbul(): Promise<string> {
  const rows = await sql<{ today: string }>(`select ${TODAY}::text as today`);
  return rows[0]?.today ?? new Date().toISOString().slice(0, 10);
}

export async function listCompanies(): Promise<Company[]> {
  return sql<Company>(`
    select c.*, count(p.id)::int as personnel_count
    from companies c
    left join personnel p on p.company_id = c.id
    group by c.id
    order by c.name
  `);
}

export async function listPersonnel(filters: { q?: string; status?: string; companyId?: number }): Promise<PersonnelRow[]> {
  const clauses = ["true"];
  const params: unknown[] = [];
  if (filters.q) {
    params.push(`%${filters.q}%`);
    clauses.push(`(p.full_name ilike $${params.length} or p.passport_no ilike $${params.length} or p.nationality ilike $${params.length})`);
  }
  if (filters.status) {
    params.push(filters.status);
    clauses.push(`p.status = $${params.length}`);
  }
  if (filters.companyId) {
    params.push(filters.companyId);
    clauses.push(`p.company_id = $${params.length}`);
  }
  return sql<PersonnelRow>(
    `
    select
      p.id, p.company_id, c.name as company_name, p.full_name, p.nationality, p.passport_no,
      p.passport_expires_on::text, p.job_title, p.status,
      p.visa_expires_on::text, p.residence_expires_on::text,
      (select count(*)::int from documents d where d.personnel_id = p.id and d.status <> 'tamam') as missing_docs,
      (select w.valid_until::text from work_permits w where w.personnel_id = p.id and w.status = 'onaylandi' order by w.valid_until desc nulls last limit 1) as permit_until,
      (select k.ends_on::text from contracts k where k.personnel_id = p.id and k.status = 'aktif' order by k.ends_on desc limit 1) as contract_until
    from personnel p
    join companies c on c.id = p.company_id
    where ${clauses.join(" and ")}
    order by p.full_name
    `,
    params,
  );
}

export async function getPersonnel(id: number) {
  const people = await sql<PersonnelRow & {
    birth_date: string | null;
    visa_type: string;
    arrival_on: string | null;
    phone: string;
    email: string;
  }>(
    `
    select
      p.id, p.company_id, c.name as company_name, p.full_name, p.nationality, p.passport_no,
      p.passport_expires_on::text, p.birth_date::text, p.job_title, p.status, p.visa_type,
      p.visa_expires_on::text, p.residence_expires_on::text, p.arrival_on::text, p.phone, p.email,
      (select count(*)::int from documents d where d.personnel_id = p.id and d.status <> 'tamam') as missing_docs,
      (select w.valid_until::text from work_permits w where w.personnel_id = p.id and w.status = 'onaylandi' order by w.valid_until desc nulls last limit 1) as permit_until,
      (select k.ends_on::text from contracts k where k.personnel_id = p.id and k.status = 'aktif' order by k.ends_on desc limit 1) as contract_until
    from personnel p
    join companies c on c.id = p.company_id
    where p.id = $1
    `,
    [id],
  );
  const person = people[0];
  if (!person) return null;
  const [documents, permits, contracts, processes, notes] = await Promise.all([
    sql<{ id: number; kind: string; label: string; status: string; expires_on: string | null; note: string }>(
      `select id, kind, label, status, expires_on::text, note from documents where personnel_id = $1 order by id`,
      [id],
    ),
    sql<{ id: number; kind: string; status: string; applied_on: string | null; decided_on: string | null; valid_until: string | null; reference_no: string; note: string }>(
      `select id, kind, status, applied_on::text, decided_on::text, valid_until::text, reference_no, note from work_permits where personnel_id = $1 order by id desc`,
      [id],
    ),
    sql<{ id: number; starts_on: string; ends_on: string; salary_note: string; status: string; note: string }>(
      `select id, starts_on::text, ends_on::text, salary_note, status, note from contracts where personnel_id = $1 order by ends_on desc`,
      [id],
    ),
    sql<{ id: number; title: string; kind: string; status: string; due_on: string | null; owner_note: string }>(
      `select id, title, kind, status, due_on::text, owner_note from processes where personnel_id = $1 order by due_on nulls last, id`,
      [id],
    ),
    sql<{ id: number; body: string; created_at: string }>(
      `select id, body, created_at::text from notes where personnel_id = $1 order by created_at desc`,
      [id],
    ),
  ]);
  return { person, documents, permits, contracts, processes, notes };
}

export async function listPermits() {
  return sql<{
    id: number;
    personnel_id: number;
    full_name: string;
    company_name: string;
    kind: string;
    status: string;
    applied_on: string | null;
    valid_until: string | null;
    reference_no: string;
    note: string;
  }>(`
    select w.id, w.personnel_id, p.full_name, c.name as company_name, w.kind, w.status,
      w.applied_on::text, w.valid_until::text, w.reference_no, w.note
    from work_permits w
    join personnel p on p.id = w.personnel_id
    join companies c on c.id = p.company_id
    order by w.valid_until nulls first, p.full_name
  `);
}

export async function listProcesses() {
  return sql<{
    id: number;
    title: string;
    kind: string;
    status: string;
    due_on: string | null;
    owner_note: string;
    full_name: string | null;
    company_name: string | null;
    personnel_id: number | null;
  }>(`
    select s.id, s.title, s.kind, s.status, s.due_on::text, s.owner_note, s.personnel_id,
      p.full_name, c.name as company_name
    from processes s
    left join personnel p on p.id = s.personnel_id
    left join companies c on c.id = coalesce(s.company_id, p.company_id)
    order by case s.status when 'tamam' then 1 else 0 end, s.due_on nulls last, s.id
  `);
}

export async function listRequests() {
  return sql<{
    id: number;
    title: string;
    detail: string;
    status: string;
    due_on: string | null;
    company_name: string;
    full_name: string | null;
    company_id: number;
    personnel_id: number | null;
  }>(`
    select r.id, r.title, r.detail, r.status, r.due_on::text, r.company_id, r.personnel_id,
      c.name as company_name, p.full_name
    from requests r
    join companies c on c.id = r.company_id
    left join personnel p on p.id = r.personnel_id
    order by case r.status when 'kapandi' then 1 else 0 end, r.due_on nulls last, r.id desc
  `);
}

export async function dashboard() {
  const today = await todayIstanbul();
  const [counts] = await sql<{
    companies: number;
    personnel: number;
    working: number;
    open_requests: number;
    open_processes: number;
  }>(`
    select
      (select count(*)::int from companies) as companies,
      (select count(*)::int from personnel) as personnel,
      (select count(*)::int from personnel where status = 'calisiyor') as working,
      (select count(*)::int from requests where status <> 'kapandi') as open_requests,
      (select count(*)::int from processes where status <> 'tamam') as open_processes
  `);
  const people = await listPersonnel({});
  const processes = await listProcesses();
  const requests = await listRequests();
  return { today, counts, people, processes, requests };
}

export async function originPeople() {
  return sql<{
    id: number;
    full_name: string;
    nationality: string;
    job_title: string;
    status: string;
    arrival_on: string | null;
    passport_expires_on: string | null;
    company_name: string;
    missing_docs: number;
  }>(`
    select
      p.id, p.full_name, p.nationality, p.job_title, p.status,
      p.arrival_on::text, p.passport_expires_on::text, c.name as company_name,
      (select count(*)::int from documents d where d.personnel_id = p.id and d.status <> 'tamam') as missing_docs
    from personnel p
    join companies c on c.id = p.company_id
    order by p.arrival_on nulls last, p.full_name
  `);
}

export async function calendarBoard() {
  const today = await todayIstanbul();
  const [people, contracts, permits, processes] = await Promise.all([
    listPersonnel({}),
    sql<{ personnel_id: number; starts_on: string; ends_on: string }>(
      `select personnel_id, starts_on::text, ends_on::text from contracts where status = 'aktif'`,
    ),
    sql<{ personnel_id: number; valid_until: string }>(
      `select personnel_id, valid_until::text from work_permits where status = 'onaylandi' and valid_until is not null`,
    ),
    listProcesses(),
  ]);
  return { today, people, contracts, permits, processes };
}

export async function reportRows() {
  return sql<{
    company_name: string;
    personnel: number;
    working: number;
    missing_docs: number;
    permits_soon: number;
  }>(`
    select
      c.name as company_name,
      count(p.id)::int as personnel,
      count(p.id) filter (where p.status = 'calisiyor')::int as working,
      coalesce(sum((select count(*) from documents d where d.personnel_id = p.id and d.status <> 'tamam')), 0)::int as missing_docs,
      count(p.id) filter (
        where exists (
          select 1 from work_permits w
          where w.personnel_id = p.id and w.status = 'onaylandi'
            and w.valid_until is not null
            and w.valid_until <= ${TODAY} + 60
        )
      )::int as permits_soon
    from companies c
    left join personnel p on p.company_id = c.id
    group by c.id
    order by c.name
  `);
}

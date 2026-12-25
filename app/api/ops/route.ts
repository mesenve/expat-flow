import { DOCUMENT_KINDS } from "@/lib/labels";
import { refuseCrossSite } from "@/lib/guard";
import { sql } from "@/lib/db";

const PERSONNEL_STATUS = new Set(["aday", "basvuru", "calisiyor", "izinli", "ayrildi"]);
const DOCUMENT_STATUS = new Set(["eksik", "bekleniyor", "tamam"]);
const PERMIT_KIND = new Set(["ilk", "yenileme", "transfer"]);
const PERMIT_STATUS = new Set(["hazirlik", "basvuruldu", "onaylandi", "reddedildi", "suresi_doldu"]);
const PROCESS_KIND = new Set(["konsolosluk", "calisma_izni", "oturma", "noter", "sgk", "diger"]);
const PROCESS_STATUS = new Set(["acik", "bekliyor", "tamam"]);
const REQUEST_STATUS = new Set(["acik", "islemde", "kapandi"]);

function text(value: unknown, max: number, required = false): string | null {
  if (typeof value !== "string") return required ? null : "";
  const trimmed = value.trim();
  if (required && trimmed.length === 0) return null;
  if (trimmed.length > max) return null;
  return trimmed;
}

function idOf(value: unknown): number | null {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

function dateOf(value: unknown): string | null | undefined {
  if (value == null || value === "") return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  return value;
}

function bad(message: string) {
  return Response.json({ error: message }, { status: 400 });
}

export async function POST(request: Request) {
  const blocked = refuseCrossSite(request);
  if (blocked) return blocked;

  const raw = await request.text();
  if (raw.length > 32_000) return bad("İstek çok büyük.");
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return bad("Geçersiz istek.");
  }
  const action = text(body.action, 40, true);
  if (!action) return bad("İşlem belirtilmedi.");

  try {
    if (action === "company.create") {
      const name = text(body.name, 160, true);
      if (!name) return bad("Şirket adı gerekli.");
      const rows = await sql<{ id: number }>(
        `insert into companies (name, city, contact_name, contact_phone, contact_email, notes)
         values ($1, $2, $3, $4, $5, $6) returning id`,
        [
          name,
          text(body.city, 80) ?? "",
          text(body.contact_name, 120) ?? "",
          text(body.contact_phone, 40) ?? "",
          text(body.contact_email, 160) ?? "",
          text(body.notes, 1000) ?? "",
        ],
      );
      return Response.json({ id: rows[0]?.id });
    }

    if (action === "personnel.create") {
      const companyId = idOf(body.company_id);
      const fullName = text(body.full_name, 160, true);
      const nationality = text(body.nationality, 80, true);
      const passportNo = text(body.passport_no, 40, true);
      const status = text(body.status, 20) || "aday";
      const passportExpires = dateOf(body.passport_expires_on);
      if (!companyId || !fullName || !nationality || !passportNo) return bad("Ad, uyruk, pasaport ve şirket gerekli.");
      if (!PERSONNEL_STATUS.has(status) || passportExpires === undefined) return bad("Geçersiz personel bilgisi.");
      const company = await sql("select id from companies where id = $1", [companyId]);
      if (company.length === 0) return bad("Şirket bulunamadı.");
      const rows = await sql<{ id: number }>(
        `insert into personnel (
           company_id, full_name, nationality, passport_no, passport_expires_on, job_title, status, phone, email
         ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9) returning id`,
        [
          companyId,
          fullName,
          nationality,
          passportNo,
          passportExpires,
          text(body.job_title, 120) ?? "",
          status,
          text(body.phone, 40) ?? "",
          text(body.email, 160) ?? "",
        ],
      );
      const personnelId = rows[0]?.id;
      if (!personnelId) return bad("Personel kaydedilemedi.");
      for (const [kind, label] of DOCUMENT_KINDS) {
        await sql(
          `insert into documents (personnel_id, kind, label, status, expires_on) values ($1, $2, $3, 'eksik', $4)`,
          [personnelId, kind, label, kind === "pasaport" ? passportExpires : null],
        );
      }
      return Response.json({ id: personnelId });
    }

    if (action === "personnel.update") {
      const id = idOf(body.id);
      const status = text(body.status, 20, true);
      const passportExpires = dateOf(body.passport_expires_on);
      const visaExpires = dateOf(body.visa_expires_on);
      const residenceExpires = dateOf(body.residence_expires_on);
      if (!id || !status || !PERSONNEL_STATUS.has(status)) return bad("Geçersiz personel.");
      if (passportExpires === undefined || visaExpires === undefined || residenceExpires === undefined) {
        return bad("Tarih biçimi geçersiz.");
      }
      await sql(
        `update personnel set status = $2, passport_expires_on = $3, visa_type = $4,
           visa_expires_on = $5, residence_expires_on = $6, job_title = $7, phone = $8
         where id = $1`,
        [
          id,
          status,
          passportExpires,
          text(body.visa_type, 80) ?? "",
          visaExpires,
          residenceExpires,
          text(body.job_title, 120) ?? "",
          text(body.phone, 40) ?? "",
        ],
      );
      return Response.json({ ok: true });
    }

    if (action === "document.set") {
      const id = idOf(body.id);
      const status = text(body.status, 20, true);
      if (!id || !status || !DOCUMENT_STATUS.has(status)) return bad("Geçersiz evrak durumu.");
      await sql(`update documents set status = $2, note = $3 where id = $1`, [id, status, text(body.note, 400) ?? ""]);
      return Response.json({ ok: true });
    }

    if (action === "permit.create") {
      const personnelId = idOf(body.personnel_id);
      const kind = text(body.kind, 20, true);
      if (!personnelId || !kind || !PERMIT_KIND.has(kind)) return bad("İzin türü gerekli.");
      await sql(
        `insert into work_permits (personnel_id, kind, status, note) values ($1, $2, 'hazirlik', $3)`,
        [personnelId, kind, text(body.note, 400) ?? ""],
      );
      return Response.json({ ok: true });
    }

    if (action === "permit.update") {
      const id = idOf(body.id);
      const status = text(body.status, 20, true);
      const validUntil = dateOf(body.valid_until);
      const appliedOn = dateOf(body.applied_on);
      if (!id || !status || !PERMIT_STATUS.has(status)) return bad("Geçersiz izin.");
      if (validUntil === undefined || appliedOn === undefined) return bad("Tarih biçimi geçersiz.");
      await sql(
        `update work_permits set status = $2, valid_until = $3, applied_on = $4, reference_no = $5, note = $6 where id = $1`,
        [id, status, validUntil, appliedOn, text(body.reference_no, 40) ?? "", text(body.note, 400) ?? ""],
      );
      return Response.json({ ok: true });
    }

    if (action === "contract.create") {
      const personnelId = idOf(body.personnel_id);
      const starts = dateOf(body.starts_on);
      const ends = dateOf(body.ends_on);
      if (!personnelId || !starts || !ends) return bad("Sözleşme tarihleri gerekli.");
      if (ends < starts) return bad("Bitiş, başlangıçtan önce olamaz.");
      await sql(
        `insert into contracts (personnel_id, starts_on, ends_on, salary_note, status, note)
         values ($1, $2, $3, $4, 'aktif', $5)`,
        [personnelId, starts, ends, text(body.salary_note, 200) ?? "", text(body.note, 400) ?? ""],
      );
      return Response.json({ ok: true });
    }

    if (action === "process.create") {
      const title = text(body.title, 200, true);
      const kind = text(body.kind, 20, true);
      const personnelId = body.personnel_id ? idOf(body.personnel_id) : null;
      const due = dateOf(body.due_on);
      if (!title || !kind || !PROCESS_KIND.has(kind) || due === undefined) return bad("Süreç başlığı ve türü gerekli.");
      if (body.personnel_id && !personnelId) return bad("Personel geçersiz.");
      let companyId: number | null = null;
      if (personnelId) {
        const rows = await sql<{ company_id: number }>("select company_id from personnel where id = $1", [personnelId]);
        companyId = rows[0]?.company_id ?? null;
        if (!companyId) return bad("Personel bulunamadı.");
      }
      await sql(
        `insert into processes (personnel_id, company_id, title, kind, status, due_on, owner_note)
         values ($1, $2, $3, $4, 'acik', $5, $6)`,
        [personnelId, companyId, title, kind, due, text(body.owner_note, 400) ?? ""],
      );
      return Response.json({ ok: true });
    }

    if (action === "process.update") {
      const id = idOf(body.id);
      const status = text(body.status, 20, true);
      if (!id || !status || !PROCESS_STATUS.has(status)) return bad("Geçersiz süreç.");
      await sql(`update processes set status = $2 where id = $1`, [id, status]);
      return Response.json({ ok: true });
    }

    if (action === "request.create") {
      const companyId = idOf(body.company_id);
      const title = text(body.title, 200, true);
      const due = dateOf(body.due_on);
      const personnelId = body.personnel_id ? idOf(body.personnel_id) : null;
      if (!companyId || !title || due === undefined) return bad("Şirket ve talep başlığı gerekli.");
      await sql(
        `insert into requests (company_id, personnel_id, title, detail, status, due_on)
         values ($1, $2, $3, $4, 'acik', $5)`,
        [companyId, personnelId, title, text(body.detail, 1000) ?? "", due],
      );
      return Response.json({ ok: true });
    }

    if (action === "request.update") {
      const id = idOf(body.id);
      const status = text(body.status, 20, true);
      if (!id || !status || !REQUEST_STATUS.has(status)) return bad("Geçersiz talep.");
      await sql(`update requests set status = $2 where id = $1`, [id, status]);
      return Response.json({ ok: true });
    }

    if (action === "note.create") {
      const personnelId = idOf(body.personnel_id);
      const bodyText = text(body.body, 2000, true);
      if (!personnelId || !bodyText) return bad("Not boş olamaz.");
      const rows = await sql<{ company_id: number }>("select company_id from personnel where id = $1", [personnelId]);
      if (!rows[0]) return bad("Personel bulunamadı.");
      await sql(`insert into notes (personnel_id, company_id, body) values ($1, $2, $3)`, [
        personnelId,
        rows[0].company_id,
        bodyText,
      ]);
      return Response.json({ ok: true });
    }

    return bad("Bilinmeyen işlem.");
  } catch (error) {
    console.error("ops mutation failed", error instanceof Error ? error.message : "error");
    return Response.json({ error: "Kayıt tamamlanamadı." }, { status: 500 });
  }
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Button,
  DialogFooter,
  fieldClass,
  FormError,
  Input,
  Label,
  OpsDialog,
  postOps,
  Textarea,
} from "@/components/ops-client";
import { CONTRACT_STATUS, PERMIT_KIND, PROCESS_KIND } from "@/lib/labels";

type CompanyOption = { id: number; name: string };
type PersonOption = { id: number; full_name: string; company_id: number };

function useSubmit(close: () => void) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(payload: Record<string, unknown>, after?: (id?: number) => void) {
    setPending(true);
    setError("");
    try {
      const result = await postOps(payload);
      close();
      if (after) after(result.id);
      else router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kayıt tamamlanamadı.");
    } finally {
      setPending(false);
    }
  }
  return { error, pending, submit, setError };
}

export function CompanyDialog() {
  return (
    <OpsDialog title="İşveren ekle" description="Yabancı personel getiren şirketin iletişim bilgileri." trigger="Şirket ekle">
      {(close) => <CompanyForm close={close} />}
    </OpsDialog>
  );
}

function CompanyForm({ close }: { close: () => void }) {
  const { error, pending, submit, setError } = useSubmit(close);
  return (
    <form
      className="grid gap-3"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        if (!String(data.get("name") ?? "").trim()) {
          setError("Şirket adı gerekli.");
          return;
        }
        void submit({
          action: "company.create",
          name: data.get("name"),
          city: data.get("city"),
          contact_name: data.get("contact_name"),
          contact_phone: data.get("contact_phone"),
          contact_email: data.get("contact_email"),
          notes: data.get("notes"),
        });
      }}
    >
      <Field label="Şirket adı" name="name" required />
      <Field label="Şehir" name="city" />
      <Field label="İrtibat kişisi" name="contact_name" />
      <Field label="Telefon" name="contact_phone" />
      <Field label="E-posta" name="contact_email" type="email" />
      <div className="grid gap-1.5">
        <Label htmlFor="notes">Not</Label>
        <Textarea id="notes" name="notes" rows={3} />
      </div>
      <FormError message={error} />
      <DialogFooter>
        <Button type="submit" disabled={pending}>
          {pending ? "Kaydediliyor" : "Kaydet"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function PersonnelDialog({ companies }: { companies: CompanyOption[] }) {
  const router = useRouter();
  return (
    <OpsDialog
      title="Personel ekle"
      description="Kayıt açılınca standart evrak listesi eksik olarak oluşur."
      trigger="Personel ekle"
    >
      {(close) => <PersonnelForm close={close} companies={companies} onCreated={(id) => id && router.push(`/personel/${id}`)} />}
    </OpsDialog>
  );
}

function PersonnelForm({
  close,
  companies,
  onCreated,
}: {
  close: () => void;
  companies: CompanyOption[];
  onCreated: (id?: number) => void;
}) {
  const { error, pending, submit } = useSubmit(close);
  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        void submit(
          {
            action: "personnel.create",
            company_id: data.get("company_id"),
            full_name: data.get("full_name"),
            nationality: data.get("nationality"),
            passport_no: data.get("passport_no"),
            passport_expires_on: data.get("passport_expires_on"),
            job_title: data.get("job_title"),
            status: data.get("status"),
            phone: data.get("phone"),
            email: data.get("email"),
          },
          onCreated,
        );
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="company_id">İşveren</Label>
        <select id="company_id" name="company_id" required className={fieldClass} defaultValue="">
          <option value="" disabled>
            Şirket seçin
          </option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
      </div>
      <Field label="Ad soyad" name="full_name" required />
      <Field label="Uyruk" name="nationality" required />
      <Field label="Pasaport no" name="passport_no" required />
      <Field label="Pasaport bitiş" name="passport_expires_on" type="date" />
      <Field label="Görev" name="job_title" />
      <div className="grid gap-1.5">
        <Label htmlFor="status">Durum</Label>
        <select id="status" name="status" className={fieldClass} defaultValue="aday">
          <option value="aday">Aday</option>
          <option value="basvuru">Başvuru</option>
          <option value="calisiyor">Çalışıyor</option>
        </select>
      </div>
      <Field label="Telefon" name="phone" />
      <Field label="E-posta" name="email" type="email" />
      <FormError message={error} />
      <DialogFooter>
        <Button type="submit" disabled={pending || companies.length === 0}>
          {pending ? "Kaydediliyor" : "Kaydet"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function PersonEditor({
  person,
}: {
  person: {
    id: number;
    status: string;
    passport_expires_on: string | null;
    visa_type: string;
    visa_expires_on: string | null;
    residence_expires_on: string | null;
    job_title: string;
    phone: string;
  };
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <form
      className="grid gap-3 sm:grid-cols-2"
      onSubmit={async (event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setPending(true);
        setError("");
        try {
          await postOps({
            action: "personnel.update",
            id: person.id,
            status: data.get("status"),
            passport_expires_on: data.get("passport_expires_on"),
            visa_type: data.get("visa_type"),
            visa_expires_on: data.get("visa_expires_on"),
            residence_expires_on: data.get("residence_expires_on"),
            job_title: data.get("job_title"),
            phone: data.get("phone"),
          });
          router.refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Güncellenemedi.");
        } finally {
          setPending(false);
        }
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="status">Durum</Label>
        <select id="status" name="status" className={fieldClass} defaultValue={person.status}>
          <option value="aday">Aday</option>
          <option value="basvuru">Başvuru</option>
          <option value="calisiyor">Çalışıyor</option>
          <option value="izinli">İzinli</option>
          <option value="ayrildi">Ayrıldı</option>
        </select>
      </div>
      <Field label="Görev" name="job_title" defaultValue={person.job_title} />
      <Field label="Pasaport bitiş" name="passport_expires_on" type="date" defaultValue={person.passport_expires_on ?? ""} />
      <Field label="Vize türü" name="visa_type" defaultValue={person.visa_type} />
      <Field label="Vize bitiş" name="visa_expires_on" type="date" defaultValue={person.visa_expires_on ?? ""} />
      <Field label="Oturma bitiş" name="residence_expires_on" type="date" defaultValue={person.residence_expires_on ?? ""} />
      <Field label="Telefon" name="phone" defaultValue={person.phone} />
      <div className="sm:col-span-2">
        <FormError message={error} />
        <Button type="submit" disabled={pending}>
          {pending ? "Kaydediliyor" : "Dosyayı güncelle"}
        </Button>
      </div>
    </form>
  );
}

export function PermitDialog({ personnelId }: { personnelId: number }) {
  return (
    <OpsDialog title="Çalışma izni aç" description="İlk başvuru, yenileme veya transfer dosyası." trigger="İzin dosyası aç">
      {(close) => <PermitForm close={close} personnelId={personnelId} />}
    </OpsDialog>
  );
}

function PermitForm({ close, personnelId }: { close: () => void; personnelId: number }) {
  const { error, pending, submit } = useSubmit(close);
  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        void submit({ action: "permit.create", personnel_id: personnelId, kind: data.get("kind"), note: data.get("note") });
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="kind">Tür</Label>
        <select id="kind" name="kind" className={fieldClass} defaultValue="ilk">
          {Object.entries(PERMIT_KIND).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="note">Not</Label>
        <Textarea id="note" name="note" rows={3} />
      </div>
      <FormError message={error} />
      <DialogFooter>
        <Button type="submit" disabled={pending}>
          Kaydet
        </Button>
      </DialogFooter>
    </form>
  );
}

export function PermitEditor({
  permit,
}: {
  permit: { id: number; status: string; valid_until: string | null; applied_on: string | null; reference_no: string; note: string };
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  return (
    <form
      className="grid gap-2 rounded-lg border p-3 sm:grid-cols-2"
      onSubmit={async (event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setError("");
        try {
          await postOps({
            action: "permit.update",
            id: permit.id,
            status: data.get("status"),
            valid_until: data.get("valid_until"),
            applied_on: data.get("applied_on"),
            reference_no: data.get("reference_no"),
            note: data.get("note"),
          });
          router.refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Güncellenemedi.");
        }
      }}
    >
      <select name="status" className={fieldClass} defaultValue={permit.status} aria-label="İzin durumu">
        <option value="hazirlik">Hazırlık</option>
        <option value="basvuruldu">Başvuruldu</option>
        <option value="onaylandi">Onaylandı</option>
        <option value="reddedildi">Reddedildi</option>
        <option value="suresi_doldu">Süresi doldu</option>
      </select>
      <Input name="reference_no" defaultValue={permit.reference_no} placeholder="Başvuru no" />
      <Input name="applied_on" type="date" defaultValue={permit.applied_on ?? ""} aria-label="Başvuru tarihi" />
      <Input name="valid_until" type="date" defaultValue={permit.valid_until ?? ""} aria-label="Geçerlilik" />
      <Input name="note" defaultValue={permit.note} placeholder="Not" className="sm:col-span-2" />
      <FormError message={error} />
      <Button type="submit" variant="outline">
        İzni güncelle
      </Button>
    </form>
  );
}

export function ContractDialog({ personnelId }: { personnelId: number }) {
  return (
    <OpsDialog title="Sözleşme ekle" description="Belirli süreli iş sözleşmesinin başlangıç ve bitişi." trigger="Sözleşme ekle">
      {(close) => <ContractForm close={close} personnelId={personnelId} />}
    </OpsDialog>
  );
}

function ContractForm({ close, personnelId }: { close: () => void; personnelId: number }) {
  const { error, pending, submit } = useSubmit(close);
  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        void submit({
          action: "contract.create",
          personnel_id: personnelId,
          starts_on: data.get("starts_on"),
          ends_on: data.get("ends_on"),
          salary_note: data.get("salary_note"),
          note: data.get("note"),
        });
      }}
    >
      <Field label="Başlangıç" name="starts_on" type="date" required />
      <Field label="Bitiş" name="ends_on" type="date" required />
      <Field label="Ücret notu" name="salary_note" />
      <div className="grid gap-1.5">
        <Label htmlFor="note">Not</Label>
        <Textarea id="note" name="note" rows={2} />
      </div>
      <FormError message={error} />
      <DialogFooter>
        <Button type="submit" disabled={pending}>
          Kaydet
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ProcessDialog({ people }: { people: PersonOption[] }) {
  return (
    <OpsDialog title="Süreç ekle" description="Konsolosluk, izin, oturma, noter veya SGK takibi." trigger="Süreç ekle">
      {(close) => <ProcessForm close={close} people={people} />}
    </OpsDialog>
  );
}

function ProcessForm({ close, people }: { close: () => void; people: PersonOption[] }) {
  const { error, pending, submit } = useSubmit(close);
  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        void submit({
          action: "process.create",
          personnel_id: data.get("personnel_id") || undefined,
          title: data.get("title"),
          kind: data.get("kind"),
          due_on: data.get("due_on"),
          owner_note: data.get("owner_note"),
        });
      }}
    >
      <Field label="Başlık" name="title" required />
      <div className="grid gap-1.5">
        <Label htmlFor="kind">Tür</Label>
        <select id="kind" name="kind" className={fieldClass} defaultValue="konsolosluk">
          {Object.entries(PROCESS_KIND).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="personnel_id">Personel</Label>
        <select id="personnel_id" name="personnel_id" className={fieldClass} defaultValue="">
          <option value="">Şirket geneli</option>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.full_name}
            </option>
          ))}
        </select>
      </div>
      <Field label="Son tarih" name="due_on" type="date" />
      <div className="grid gap-1.5">
        <Label htmlFor="owner_note">Takip notu</Label>
        <Textarea id="owner_note" name="owner_note" rows={2} />
      </div>
      <FormError message={error} />
      <DialogFooter>
        <Button type="submit" disabled={pending}>
          Kaydet
        </Button>
      </DialogFooter>
    </form>
  );
}

export function RequestDialog({ companies, people }: { companies: CompanyOption[]; people: PersonOption[] }) {
  return (
    <OpsDialog title="İşveren talebi" description="Şirketten gelen kadro veya evrak talebini kaydedin." trigger="Talep ekle">
      {(close) => <RequestForm close={close} companies={companies} people={people} />}
    </OpsDialog>
  );
}

function RequestForm({
  close,
  companies,
  people,
}: {
  close: () => void;
  companies: CompanyOption[];
  people: PersonOption[];
}) {
  const { error, pending, submit } = useSubmit(close);
  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        void submit({
          action: "request.create",
          company_id: data.get("company_id"),
          personnel_id: data.get("personnel_id") || undefined,
          title: data.get("title"),
          detail: data.get("detail"),
          due_on: data.get("due_on"),
        });
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="company_id">İşveren</Label>
        <select id="company_id" name="company_id" required className={fieldClass} defaultValue="">
          <option value="" disabled>
            Şirket seçin
          </option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="personnel_id">İlgili personel</Label>
        <select id="personnel_id" name="personnel_id" className={fieldClass} defaultValue="">
          <option value="">Yok</option>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.full_name}
            </option>
          ))}
        </select>
      </div>
      <Field label="Başlık" name="title" required />
      <div className="grid gap-1.5">
        <Label htmlFor="detail">Ayrıntı</Label>
        <Textarea id="detail" name="detail" rows={3} />
      </div>
      <Field label="Son tarih" name="due_on" type="date" />
      <FormError message={error} />
      <DialogFooter>
        <Button type="submit" disabled={pending}>
          Kaydet
        </Button>
      </DialogFooter>
    </form>
  );
}

export function NoteForm({ personnelId }: { personnelId: number }) {
  const router = useRouter();
  const [error, setError] = useState("");
  return (
    <form
      className="grid gap-2"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        setError("");
        try {
          await postOps({ action: "note.create", personnel_id: personnelId, body: data.get("body") });
          form.reset();
          router.refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Not eklenemedi.");
        }
      }}
    >
      <Label htmlFor="body">Takip notu</Label>
      <Textarea id="body" name="body" rows={3} required maxLength={2000} />
      <FormError message={error} />
      <Button type="submit" variant="outline">
        Notu kaydet
      </Button>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} required={required} defaultValue={defaultValue} />
    </div>
  );
}

export { CONTRACT_STATUS };

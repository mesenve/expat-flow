-- Fictional sample rows for first use. Passport numbers are placeholders, not real records.
insert into companies (name, city, contact_name, contact_phone, contact_email, notes) values
  ('Marmara Gıda A.Ş.', 'Kocaeli', 'Ayşe Demir', '0262 000 10 01', 'ik@marmara-ornek.example', 'Örnek işveren. Üretim hattı için yabancı personel.'),
  ('Ege Tekstil Ltd.', 'İzmir', 'Murat Kaya', '0232 000 10 02', 'operasyon@ege-ornek.example', 'Örnek işveren. Kaynak ve bakım kadrosu.'),
  ('Anadolu Lojistik A.Ş.', 'Eskişehir', 'Selin Arslan', '0222 000 10 03', 'ik@anadolu-ornek.example', 'Örnek işveren. Depo ve saha operasyonu.');

insert into personnel (
  company_id, full_name, nationality, passport_no, passport_expires_on, birth_date,
  job_title, status, visa_type, visa_expires_on, residence_expires_on, arrival_on, phone, email
)
select c.id, v.full_name, v.nationality, v.passport_no, v.passport_expires_on, v.birth_date,
  v.job_title, v.status, v.visa_type, v.visa_expires_on, v.residence_expires_on, v.arrival_on, v.phone, v.email
from companies c
join (
  values
    ('Marmara Gıda A.Ş.', 'Elena Petrova', 'Rusya', 'ORNEK-RU-1001', (current_date + 420), date '1992-04-18', 'Kalite kontrol uzmanı', 'calisiyor', 'Çalışma vizesi', (current_date + 80), (current_date + 48), (current_date - 300), '0532 000 20 01', 'elena@ornek.example'),
    ('Ege Tekstil Ltd.', 'Kwame Mensah', 'Gana', 'ORNEK-GH-1002', (current_date + 200), date '1988-11-02', 'Kaynakçı', 'basvuru', 'Çalışma vizesi', null, null, null, '0532 000 20 02', 'kwame@ornek.example'),
    ('Marmara Gıda A.Ş.', 'Lina Haddad', 'Lübnan', 'ORNEK-LB-1003', (current_date - 12), date '1995-07-09', 'Laboratuvar teknisyeni', 'calisiyor', 'Çalışma vizesi', (current_date + 25), (current_date + 25), (current_date - 180), '0532 000 20 03', 'lina@ornek.example'),
    ('Anadolu Lojistik A.Ş.', 'Tomasz Nowak', 'Polonya', 'ORNEK-PL-1004', (current_date + 600), date '1990-01-27', 'Depo şefi', 'aday', '', null, null, null, '0532 000 20 04', 'tomasz@ornek.example'),
    ('Ege Tekstil Ltd.', 'Mei Chen', 'Çin', 'ORNEK-CN-1005', (current_date + 150), date '1993-09-14', 'Bakım teknisyeni', 'calisiyor', 'Çalışma vizesi', (current_date + 40), (current_date + 40), (current_date - 90), '0532 000 20 05', 'mei@ornek.example')
) as v(company_name, full_name, nationality, passport_no, passport_expires_on, birth_date, job_title, status, visa_type, visa_expires_on, residence_expires_on, arrival_on, phone, email)
  on c.name = v.company_name;

insert into documents (personnel_id, kind, label, status, expires_on, note)
select p.id, d.kind, d.label,
  case
    when p.passport_no = 'ORNEK-GH-1002' and d.kind in ('diploma', 'adli_sicil') then 'eksik'
    when p.passport_no = 'ORNEK-GH-1002' and d.kind = 'saglik' then 'bekleniyor'
    when p.passport_no = 'ORNEK-PL-1004' then 'eksik'
    when p.passport_no = 'ORNEK-LB-1003' and d.kind = 'pasaport' then 'bekleniyor'
    else 'tamam'
  end,
  case when d.kind = 'pasaport' then p.passport_expires_on else null end,
  ''
from personnel p
cross join (
  values
    ('pasaport', 'Pasaport'),
    ('diploma', 'Diploma veya denklik'),
    ('adli_sicil', 'Adli sicil'),
    ('saglik', 'Sağlık raporu'),
    ('fotograf', 'Biyometrik fotoğraf'),
    ('sozlesme', 'İş sözleşmesi')
) as d(kind, label);

insert into work_permits (personnel_id, kind, status, applied_on, decided_on, valid_until, reference_no, note)
select p.id, v.kind, v.status, v.applied_on, v.decided_on, v.valid_until, v.reference_no, v.note
from personnel p
join (
  values
    ('ORNEK-RU-1001', 'ilk', 'onaylandi', (current_date - 280), (current_date - 240), (current_date + 22), 'CI-ORNEK-2401', 'Yenileme penceresi açıldı.'),
    ('ORNEK-GH-1002', 'ilk', 'hazirlik', null, null, null, '', 'Eksik diploma ve adli sicil bekleniyor.'),
    ('ORNEK-LB-1003', 'ilk', 'onaylandi', (current_date - 160), (current_date - 130), (current_date + 110), 'CI-ORNEK-2408', ''),
    ('ORNEK-CN-1005', 'ilk', 'onaylandi', (current_date - 70), (current_date - 40), (current_date + 36), 'CI-ORNEK-2511', 'Sözleşme bitişiyle birlikte yenilenecek.')
) as v(passport_no, kind, status, applied_on, decided_on, valid_until, reference_no, note)
  on p.passport_no = v.passport_no;

insert into contracts (personnel_id, starts_on, ends_on, salary_note, status, note)
select p.id, v.starts_on, v.ends_on, v.salary_note, v.status, v.note
from personnel p
join (
  values
    ('ORNEK-RU-1001', (current_date - 300), (current_date + 65), 'Brüt ücret işveren dosyasında', 'aktif', 'Belirli süreli sözleşme.'),
    ('ORNEK-LB-1003', (current_date - 180), (current_date + 185), 'Brüt ücret işveren dosyasında', 'aktif', ''),
    ('ORNEK-CN-1005', (current_date - 90), (current_date + 35), 'Brüt ücret işveren dosyasında', 'aktif', 'Yenileme kararı bekleniyor.')
) as v(passport_no, starts_on, ends_on, salary_note, status, note)
  on p.passport_no = v.passport_no;

insert into processes (personnel_id, company_id, title, kind, status, due_on, owner_note)
select p.id, p.company_id, v.title, v.kind, v.status, v.due_on, v.owner_note
from personnel p
join (
  values
    ('ORNEK-RU-1001', 'SGK işe giriş bildirimi', 'sgk', 'tamam', (current_date - 290), 'Bildirim tamamlandı.'),
    ('ORNEK-RU-1001', 'Çalışma izni yenileme dosyası', 'calisma_izni', 'acik', (current_date + 10), 'İşveren yazısı ve güncel pasaport isteniyor.'),
    ('ORNEK-GH-1002', 'Konsolosluk randevusu', 'konsolosluk', 'acik', (current_date + 4), 'Randevu belgesi personele iletilecek.'),
    ('ORNEK-LB-1003', 'Pasaport yenileme takibi', 'konsolosluk', 'acik', (current_date - 3), 'Pasaport süresi doldu, konsolosluk dönüşü bekleniyor.'),
    ('ORNEK-CN-1005', 'Oturma izni uzatma', 'oturma', 'bekliyor', (current_date + 18), 'İkamet bitişinden önce başvuru.')
) as v(passport_no, title, kind, status, due_on, owner_note)
  on p.passport_no = v.passport_no;

insert into requests (company_id, personnel_id, title, detail, status, due_on)
select c.id, p.id, v.title, v.detail, v.status, v.due_on
from (
  values
    ('Ege Tekstil Ltd.', null, 'İki kaynakçı talebi', 'Üretim artışı için Gana ve Polonya uyruklu iki kaynakçı isteniyor.', 'acik', (current_date + 20)),
    ('Marmara Gıda A.Ş.', 'ORNEK-RU-1001', 'Elena izin yenileme evrakları', 'İşveren, yenileme için güncel görev yazısını bu hafta gönderecek.', 'islemde', (current_date + 6)),
    ('Anadolu Lojistik A.Ş.', 'ORNEK-PL-1004', 'Depo şefi aday değerlendirmesi', 'Adayın diploma ve referans kontrolü isteniyor.', 'acik', (current_date + 9))
) as v(company_name, passport_no, title, detail, status, due_on)
join companies c on c.name = v.company_name
left join personnel p on p.passport_no = v.passport_no;

insert into notes (personnel_id, company_id, body)
select p.id, p.company_id, v.body
from personnel p
join (
  values
    ('ORNEK-RU-1001', 'Yenileme için işveren yazısı istendi. Örnek kayıt.'),
    ('ORNEK-GH-1002', 'Diploma tercümesi henüz gelmedi. Örnek kayıt.'),
    ('ORNEK-LB-1003', 'Pasaport süresi dolduğu için konsolosluk arandı. Örnek kayıt.')
) as v(passport_no, body)
  on p.passport_no = v.passport_no;

# Expat Flow

Yurt dışından personel getiren ekipler için operasyon takibi. Şirketler, personel dosyaları, evrak kontrol listesi, çalışma izni, pasaport, vize, oturma, belirli süreli sözleşme, konsolosluk ve resmi süreçler ile işveren talepleri aynı yerde izlenir.

İlk açılışta örnek kayıtlar gelir. Pasaport numaraları yer tutucudur. Gerçek kimlik belgesi yüklenmez; evrak takibi durum ve tarih üzerinden yürür.

## Çalıştırma

```bash
npm install
npm run dev
```

Geliştirme sunucusu `http://127.0.0.1:43147` adresinde açılır. Yerelde veri `.pglite` klasöründe tutulur. Yayınlanan uygulamada kayıtlar Postgres veritabanında kalır.

Süre uyarılarının kontrolü:

```bash
npm run check
```

## Sayfalar

- Özet: yaklaşan bitişler, eksik evrak, geciken süreç, açık talep
- Personel: dosya, evrak listesi, izin, sözleşme, not
- Harita: personelin geldiği ülkeler ve seçilen ülkenin hikayesi
- Şirketler, çalışma izinleri, resmi süreçler, işveren talepleri, rapor

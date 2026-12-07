# Arıza Dedektifi

NHTSA araç şikayetlerini kaydeden ve şikayetin hangi araç sistemine ait
olduğunu gösteren bir web uygulaması. Sunucu yoktur; veriler tarayıcıdaki
LocalStorage'da saklanır.

## Özellikler (1. aşama)

- Şikayet ekleme formu: İngilizce şikayet metni (zorunlu, en az 20 karakter),
  marka (yaygın markalar önerisiyle), model, model yılı, elektrikli araç mı,
  sistem (10 sistemden biri, zorunlu)
- Elektrikli araç otomatik tespiti: Ödev 2'deki `elektrikli_mi()` kuralları
  (EV markaları ve EV model adları)
- Şikayet tablosu: sisteme göre renkli rozetler, uzun metinlerde ilk 100
  karakter (tıklayınca tamamı), düzenleme ve silme
- Sisteme göre filtre ve metinde arama (eşleşmeler vurgulanır)
- Özet kartları: toplam şikayet, EV şikayet oranı, en sık sistem
- Örnek veri yükle/kaldır

## Teknolojiler

- React + Vite (düz JavaScript)
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Netlify (yayın klasörü: `dist`)

## Çalıştırma

```bash
npm install
npm run dev      # geliştirme sunucusu
npm run lint     # kod denetimi (oxlint)
npm run build    # dist/ klasörüne üretim derlemesi
npm run preview  # derlemeyi yerelde önizleme
```

## Klasör yapısı

```
src/
├── components/   OzetKartlari, SikayetFormu, SikayetListesi, SistemRozeti
├── hooks/        useSikayetler: kayıt listesi + LocalStorage
├── utils/        storage, dogrulama, filtre, istatistik, model (2. aşama)
└── data/         sistemler, markalar, ornekSikayetler
public/model/     Eğitilmiş TF-IDF + Linear SVM modeli (2. aşama)
model_donusumu/   Modelin Python'dan JavaScript'e aktarılması ve doğrulaması
```

## Bir şikayet kaydı

```js
{
  id: crypto.randomUUID(),
  metin: "The engine stalled…",   // İngilizce, zorunlu
  marka: "FORD", model: "F-150",   // büyük harfe çevrilir
  modelYili: 2018,                 // ya da null
  elektrikli: false,
  sistem: "ENGINE",                // NHTSA değeri; ekranda "Motor"
  kaynak: "kullanici",             // ya da "ornek"
  olusturmaTarihi: "…", guncellemeTarihi: "…"
}
```

LocalStorage anahtarı: `ariza-dedektifi:sikayetler:v1`

## Netlify'da yayınlama

`netlify.toml` derleme ayarlarını içerir (`npm run build`, yayın klasörü
`dist`, Node 22). Depo Netlify'a bağlanınca ek ayar gerekmez.

## Yol haritası

- **2. aşama:** Ödev 2 modeliyle tarayıcıda sistem tahmini; Türkçe
  şikayetler için Chrome Translator API ile çeviri paneli
  (bkz. `AI_KULLANIMI.md` → Plan notu).

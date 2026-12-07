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

## Özellikler (2. aşama: model)

- Ödev 2'deki TF-IDF + Linear SVM modeli tarayıcıda çalışır (sunucu yok);
  uygulama açılınca bir kez yüklenir, yüklenemezse form elle çalışır
- Şikayet metni yazıldıkça (20 karakterden sonra, 400 ms gecikmeyle) ya da
  "Sistemi tahmin et" butonuyla sistem tahmini; sistem alanı otomatik
  dolar, kullanıcı değiştirebilir
- Tahmin paneli: en olası 3 sistem (göreli skor çubuğu; skorlar olasılık
  değildir) ve kararı destekleyen kelimeler
- Kayıtta modelin önerisi (`tahminSistem`) saklanır; kullanıcı öneriyi
  değiştirdiyse tabloda "model: Frenler" gibi bir işaret görünür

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
├── components/   OzetKartlari, SikayetFormu, SikayetListesi, SistemRozeti,
│                 ModelDurumu, TahminPaneli
├── hooks/        useSikayetler (kayıtlar + LocalStorage), useModel (model yükleme)
├── utils/        storage, dogrulama, filtre, istatistik, model, tahmin
└── data/         sistemler, markalar, ornekSikayetler
public/model/     Eğitilmiş TF-IDF + Linear SVM modeli (model.json + model.bin)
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
  tahminSistem: "SERVICE BRAKES",  // kayıt anında modelin önerisi ya da null
  kaynak: "kullanici",             // ya da "ornek"
  olusturmaTarihi: "…", guncellemeTarihi: "…"
}
```

LocalStorage anahtarı: `ariza-dedektifi:sikayetler:v1`

## Netlify'da yayınlama

`netlify.toml` derleme ayarlarını içerir (`npm run build`, yayın klasörü
`dist`, Node 22). Depo Netlify'a bağlanınca ek ayar gerekmez.

## Yol haritası

- Türkçe şikayetler için Chrome Translator API ile çeviri paneli
  (bkz. `AI_KULLANIMI.md` → Plan notu).
- Model için güven eşiği: Ödev 2 test kümesinden hesaplanacak
  (bkz. `AI_KULLANIMI.md` → Açık konu).

# Arıza Dedektifi

Sürücü anlatımından arızalı sisteme: şikayet metninden araç sistemi tahmini
ve arıza kaydı. NHTSA araç şikayetlerini kaydeden ve şikayetin hangi araç
sistemine ait olduğunu tarayıcıda çalışan bir modelle tahmin eden web
uygulaması. Sunucu yoktur; veriler tarayıcıdaki LocalStorage'da saklanır.

- **Canlı site:** https://ariza-dedektifi.netlify.app/
- **GitHub:** https://github.com/busra-ercan/ariza-dedektifi
- **Model eğitimi:** https://github.com/busra-ercan/vehicle-complaint-nlp-deep-learning

![Arıza Dedektifi: şikayet formu, özet kartları ve model tahmini paneli](docs/ekran-goruntusu.png)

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

## Türkçe şikayetler

- Metnin dili otomatik algılanır: tarayıcıda Language Detector API varsa o
  kullanılır (Türkçe karaktersiz yazılmış metni de yakalar), yoksa Türkçe
  karakter kuralı. Dil her durumda elle seçilebilir.
- Türkçe metinde "İngilizceye çevir": Chrome Translator API ile cihaz
  içinde çeviri (metin hiçbir sunucuya gönderilmez). Dil paketi ilk
  kullanımda iner, ilerlemesi gösterilir. Çeviri düzenlenebilir kutuda
  görünür ve model bu metinle tahmin yapar.
- Bu API'ler yalnızca masaüstü Chrome/Edge 138+'da vardır. Diğer
  tarayıcılarda (Safari, Firefox, mobil) buton gizlenir ve not gösterilir;
  Türkçe kayıt yine yapılabilir.
- Tabloda Türkçe kayıtlar "TR" etiketiyle görünür; metinde arama İngilizce
  çeviride de arar.

## Teknolojiler

- React + Vite (düz JavaScript)
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Netlify (yayın klasörü: `dist`)

## Yapay zeka kullanımı

- **Araç:** Claude Code (VS Code içinde). Modelin Python'dan JavaScript'e
  aktarılması ve doğrulaması da Claude ile yapıldı.
- **Aşamalar:** planlama, bileşen/hook üretimi, test, hata ayıklama, dokümantasyon.
- **Çalışma yöntemi:** Her adımda önce plan istedim, onaydan sonra kod
  yazıldı; her adımı tarayıcıda deneyip commit'i kendim attım.
- **Benim kararlarım ve düzelttiklerim:**
  - Model etiketlerinin Türkçe adlarla eşleştirilmesi
  - `elektrikli_mi()` kurallarının Ödev 2'den aktarılması
  - Veriden hesaplanmamış "en sık 20 marka" yerine "yaygın markalar"
  - Düzenlenen örnek kaydın kaynağının korunması
  - Türkçe karaktersiz yazılmış metinler için dil tespiti
  - İddialı olmayan sayfa metinleri
- **Ayrıntılı kayıt:** [AI_KULLANIMI.md](AI_KULLANIMI.md)

## Çalıştırma

```bash
npm install
npm run dev      # geliştirme sunucusu
npm run lint     # kod denetimi (oxlint)
npm test         # testler (aşağıya bakın)
npm run build    # dist/ klasörüne üretim derlemesi
npm run preview  # derlemeyi yerelde önizleme
```

## Testler

```bash
npm test
```

Sırayla çalışan beş test; biri başarısız olursa komut hata koduyla biter.

| Dosya | Ne test ediyor |
|---|---|
| `model_donusumu/dogrula.mjs` | JavaScript modelinin Python modeliyle aynı sonucu verdiği (1.613 metin: temizleme ve sınıf farkı 0) |
| `tests/form_tahmin.test.mjs` | Formda tahmin: 400 ms gecikme, 20 karakter sınırı, kullanıcı seçimi ve "Uygula", beklemeden kaydetme, düzenleme, model yokken elle çalışma, Türkçe uyarısı (18 kontrol) |
| `tests/tahmin_paneli.test.mjs` | Tahmin paneli: en olası 3 sistem, çubuk genişlikleri, destekleyen kelimeler, "(seçili)" işareti (8 kontrol) |
| `tests/uctan_uca.test.mjs` | Tüm uygulama: model yükleme, kayıt, LocalStorage, tablodaki "model: …" işareti, düzenleme (8 kontrol) |
| `tests/ceviri.test.mjs` | Dil tespiti ve çeviri (sahte Translator/LanguageDetector ile): API yokken not, elle dil seçimi, indirme ilerlemesi, çeviriyle tahmin, "Yeniden çevir", hata durumu, kayıt alanları, TR etiketi ve çeviride arama (26 kontrol) |

Arayüz testleri tarayıcı yerine [jsdom](https://github.com/jsdom/jsdom) ile
Node içinde çalışır; bileşenler Vite ile derlenir ve gerçek model dosyaları
kullanılır. Ortak kurulum `tests/ortam.mjs` içindedir. Testler derlemeye
(`dist/`) girmez.

## Klasör yapısı

```
src/
├── components/   OzetKartlari, SikayetFormu, SikayetListesi, SistemRozeti,
│                 ModelDurumu, TahminPaneli, DilVeCeviri
├── hooks/        useSikayetler (kayıtlar + LocalStorage), useModel (model yükleme),
│                 useCeviri (Türkçe → İngilizce çeviri)
├── utils/        storage, dogrulama, filtre, istatistik, model, tahmin,
│                 dil (dil kararı), ceviri (Chrome Translator / LanguageDetector)
└── data/         sistemler, markalar, ornekSikayetler
tests/            Arayüz ve uçtan uca testler (npm test)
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
  dil: "en",                       // "tr" ya da "en"; eski kayıtlarda yok → "en"
  metinIngilizce: null,            // Türkçe metnin İngilizcesi ya da null
  kaynak: "kullanici",             // ya da "ornek"
  olusturmaTarihi: "…", guncellemeTarihi: "…"
}
```

LocalStorage anahtarı: `ariza-dedektifi:sikayetler:v1`

## Netlify'da yayınlama

`netlify.toml` derleme ayarlarını içerir (`npm run build`, yayın klasörü
`dist`, Node 22). Depo Netlify'a bağlanınca ek ayar gerekmez.

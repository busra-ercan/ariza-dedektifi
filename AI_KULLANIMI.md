# Yapay Zekâ Kullanım Kaydı

Bu projede Claude Code (Claude Opus 5.5) yardımcı olarak kullanıldı.
Her adımda verdiğim istem, yapay zekânın önerisi ve benim kararlarım
aşağıda kısaca kayıtlıdır.

---

## Adım 0 — Planlama

**İstem:** Proje tanımı, teknik kısıtlar (React + Vite, düz JS, Tailwind v4,
LocalStorage, Netlify), 1. aşama özellikleri, 10 sistem ve klasör yapısı
önerimi verdim. Kod yazmadan önce veri modeli, bileşenler ve adım adım plan
istedim.

**Öneri:**
- Şikayet kaydı alanları: `id`, `metin`, `marka`, `model`, `modelYili`,
  `elektrikli`, `sistem`, `olusturmaTarihi`, `guncellemeTarihi`.
- `sistem` alanında NHTSA'nın İngilizce değerinin saklanması.
- Marka/model'in büyük harfe çevrilmesi, model yılının 1949–(bu yıl+1)
  arasında doğrulanması, metinde Türkçe karakter varsa uyarı verilmesi.
- LocalStorage anahtarının sürümlü olması (`ariza-dedektifi:sikayetler:v1`).
- Ek bir `SistemRozeti` bileşeni; Tailwind v4 için renk class'larının
  dinamik değil, tam metin olarak yazılması.
- 9 adımlık uygulama planı ve her adım için commit mesajı.

**Kabul ettiklerim:** Veri modeli, bileşen yapısı ve adım planı.

**Değiştirdiklerim / kararlarım:**
- Modelim sınıf olarak Türkçe ad döndürüyor. `sistem` alanında İngilizce
  değer kalsın, ama `sistemler.js`'deki etiketler modelin döndürdüğü adlarla
  harfi harfine aynı olsun (ör. "Aktarma organları", "Gövde/yapı").
  2. aşama için `etiketeGoreBul()` yardımcı fonksiyonu eklensin.
- Sistem seçimi zorunlu olsun.
- Düzenleme: kayıt üstteki forma yüklensin, buton "Güncelle" olsun.
- "Örnek veri yükle" butonu eklensin; örnek kayıtlarda `kaynak: "ornek"`
  alanı olsun ve tabloda küçük bir "örnek" etiketiyle görünsünler.
- Commit'leri ben atacağım; yapay zekâ sadece commit mesajını önerecek.

---

## Adım 1 — Proje iskeleti

**İstem:** "1. adımla başlayabilirsin."

**Öneri / yapılanlar:**
- `create-vite` ile React (JavaScript) şablonu kuruldu.
- Tailwind CSS v4 ve `@tailwindcss/vite` eklentisi kuruldu; `vite.config.js`
  içine eklendi, `src/index.css` tek satıra (`@import "tailwindcss";`) indi.
- Şablondaki demo dosyaları (`App.css`, `src/assets/`, `public/icons.svg`)
  silindi; `App.jsx` yerine Türkçe başlıklı boş bir iskelet kondu.
- `index.html` dili `tr`, başlığı "Arıza Dedektifi" yapıldı.
- `netlify.toml`: derleme komutu `npm run build`, yayın klasörü `dist`,
  Node sürümü 22.
- `src/components`, `src/hooks`, `src/utils`, `src/data` klasörleri açıldı.
- Git deposu başlatıldı (commit atılmadı).

**Kabul ettiklerim:** Adımın tamamı, olduğu gibi.

**Değiştirdiklerim:** Değişiklik yok. Bu adımın commit'ini yapay zekâdan
atmasını istedim.

---

## Ara adım — Model paketinin eklenmesi

**İstem:** Önceki ödevde hazırladığım model paketini (`model_paketi.zip`)
projeye açıp kendi mesajımla commit'lemesini istedim.

**Öneri / yapılanlar:** Yapay zekâ zip'i açmadan önce içeriğini listeleyip
dosyaların proje dışına yazılmadığını ve var olan dosyaların üzerine
yazmadığını kontrol etti, sonra komutu olduğu gibi çalıştırdı. Model
dosyalarındaki 10 sınıf adının `sistemler.js` etiketleriyle aynı olduğunu
doğruladı.

**Plandan sapma:** Model dosyaları planlanan `src/data/model.json` yerine
`public/model/` altında (`model.json` + `model.bin`). `modeliYukle()` bunları
`fetch` ile yüklüyor; 5,7 MB'lık dosyalar JavaScript paketine girmediği için
bu yer daha uygun. Tahmin kodu planlandığı gibi `src/utils/model.js` içinde.

**Kararım:** Commit'leri bundan sonra yine ben atacağım; yapay zekâ sadece
commit mesajını önerecek.

---

## Adım 2 — Sistem listesi ve LocalStorage yardımcıları

**İstem:** "2. adıma geçebilirsin."

**Öneri / yapılanlar:**
- `src/data/sistemler.js`: 10 sistem `{ deger, etiket, rozet }` biçiminde.
  Etiketler modelin sınıf adlarıyla birebir aynı. Yardımcılar:
  `degereGoreBul()`, `etiketeGoreBul()` (2. aşama için), `gecerliSistemMi()`.
  `etiketeGoreBul()` birebir eşleşme yapar; "motor" ile "Motor" eşleşmez,
  böylece model ile uygulama arasındaki uyumsuzluk gizlenmez.
- Rozet renkleri tam Tailwind sınıfı olarak yazıldı (v4 parçalı/dinamik
  sınıf adlarını bulamaz).
- `src/utils/storage.js`: `sikayetleriOku()` ve `sikayetleriYaz()`.
  LocalStorage erişilemezse ya da veri bozuksa uygulama çökmez; bozuk veri
  silinmeden önce ayrı bir anahtara yedeklenir. Yazma başarısızsa (kota
  dolu) `false` döner.
- Model dosyasındaki 10 sınıfın hepsinin `etiketeGoreBul()` ile bulunduğu
  ve storage fonksiyonlarının boş/bozuk/kota dolu durumları bir test
  betiğiyle denendi.

**Kabul ettiklerim:** Adımın tamamı, olduğu gibi.

**Değiştirdiklerim:** Değişiklik yok.

---

## Adım 3 — useSikayetler hook'u

**İstem:** "3. adıma geçebilirsin."

**Öneri / yapılanlar:**
- `src/hooks/useSikayetler.js`: şikayet listesini tutan hook. Döndürdükleri:
  `sikayetler`, `ekle`, `guncelle`, `sil`, `topluEkle` (örnek veriler için),
  `kayitHatasi` (LocalStorage'a yazılamadıysa true).
- Saf yardımcılar ayrı fonksiyonlar olarak dışa aktarıldı ve test edildi:
  `alanlariTemizle` (boşluk temizleme, marka/model büyük harf, yıl → sayı
  ya da null), `yeniKayitOlustur` (`crypto.randomUUID()`, `kaynak`,
  tarihler), `kaydiGuncelle` (id, kaynak ve oluşturma tarihi korunur).
- Büyük harf için `toLocaleUpperCase('tr')` bilerek kullanılmadı;
  İngilizce marka adlarında "Kia" → "KİA" olurdu.
- Yeni kayıtlar listenin en üstüne eklenir.

**Testte bulunan ve düzeltilen iki sorun:**
- `Boolean('hayır')` da `true` olduğu için `elektrikli` yalnızca gerçek
  `true` değerinde doğru kabul edilecek şekilde değiştirildi.
- İlk sürümde kaydetme `useEffect` içindeydi ve oxlint "effect içinde
  setState zincirleme render'a yol açar" uyarısı verdi. Kaydetme, değişikliği
  yapan işlemin içine (`degistir` fonksiyonu) taşındı: veri yalnızca gerçekten
  değiştiğinde yazılıyor, ek render olmuyor ve sayfa ilk açıldığında
  LocalStorage'a gereksiz yazma yapılmıyor.

**Kabul ettiklerim:** _(onaydan sonra doldurulacak)_

**Değiştirdiklerim:** _(onaydan sonra doldurulacak)_

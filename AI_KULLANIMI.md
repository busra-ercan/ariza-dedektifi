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

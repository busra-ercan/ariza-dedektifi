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

**Kabul ettiklerim:** Adımın tamamı, olduğu gibi.

**Değiştirdiklerim:** Değişiklik yok.

---

## Adım 4 — Şikayet ekleme formu ve doğrulama

**İstem:** "4. adıma geç."

**Öneri / yapılanlar:**
- `src/utils/dogrulama.js`: React'ten bağımsız doğrulama kuralları.
  Metin zorunlu ve en az 20 karakter; model yılı boş olabilir, doluysa
  4 haneli ve 1949–(bu yıl+1) arasında; sistem 10 değerden biri olmalı.
  Türkçe karakter kontrolü kaydı engellemez, yalnızca uyarı verir
  (model İngilizce metinlerle eğitildi).
- `src/components/SikayetFormu.jsx`: metin, marka, model, model yılı,
  elektrikli (Evet/Hayır, varsayılan Hayır) ve sistem alanları.
  - Hatalar ilk "Kaydet" denemesinden sonra gösterilir ve state'te
    tutulmaz, her render'da hesaplanır; hata düzeltilince mesaj kendiliğinden
    kaybolur.
  - Tarayıcının kendi doğrulaması kapatıldı (`noValidate`); tüm mesajlar
    Türkçe ve tutarlı.
  - Erişilebilirlik: her alanın etiketi var, hatalı alanlar `aria-invalid`
    ile işaretli, kaydetme denemesinde ilk hatalı alana odaklanılır,
    başarı mesajı ekran okuyuculara bildirilir.
  - Kayıttan sonra form temizlenir ve imleç metin alanına döner.
  - Model yılı `type="number"` yerine `inputMode="numeric"` metin alanı;
    sayı alanı "e" gibi karakterleri kabul edip boş değer döndürebiliyor.
- `App.jsx`: form hook'a bağlandı; LocalStorage'a yazılamazsa kırmızı
  uyarı gösteriliyor. Tablo gelene kadar geçici olarak kayıt sayısı yazıyor.
- Doğrulama 14 durumla test edildi; sayfa Vite üzerinden bir kez render
  edilip LocalStorage'dan okuma ve 10 sistem seçeneği kontrol edildi.

**Kabul ettiklerim:** Form, doğrulama kuralları ve hata gösterimi.

**Değiştirdiklerim:** Marka alanı ve elektrikli otomatik seçimi istedim (aşağıda).

### Adım 4 ek istekleri (commit öncesi)

**İstem:** Marka alanı serbest metin yerine en sık 20 markadan oluşan bir
öneri listesi olsun; Tesla gibi EV markaları seçilince "Elektrikli"
otomatik işaretlensin (Ödev 2'deki `elektrikli_mi()` mantığından). Ayrıca
tabloda uzun metinler 100 karakterde kısaltılsın, tıklayınca açılsın;
Elektrik sistemi rozeti farklı bir ikonla öne çıksın.

**Öneri / yapılanlar:**
- `src/data/markalar.js`: `SIK_MARKALAR` (20 marka), `ELEKTRIKLI_MARKALAR`
  (TESLA, RIVIAN, LUCID, POLESTAR, FISKER) ve `elektrikliMarkaMi()`.
- Marka alanı `<datalist>` ile öneri listesi oldu. Listede olmayan marka
  yazılabiliyor (NHTSA'da yüzlerce marka var; kapalı liste veri kaybettirir).
- EV markası girilince "Elektrikli: Evet" otomatik seçiliyor ve altında
  neden seçildiği yazıyor. Marka değiştirilirse otomatik seçim geri alınıyor.
  (Yapay zekâ "kullanıcı kendisi seçtiyse markaya bakılmıyor" dedi, ama ilk
  kod yalnızca "Evet" seçimini koruyordu; bu hata sonraki düzeltmede
  giderildi, aşağıya bakın.)
- Yalnızca tamamen elektrikli markalar otomatik işaretleniyor; FORD gibi
  karma markalarda markaya bakmak yetmiyor (model adı gerekir).
- Tablo ve rozet istekleri 5. adıma alındı.

**Açık konu:** 20 marka listesi Ödev 2 verisinden hesaplanmadı, genel
bilgiye dayalı geçici bir liste. Yapay zekâ bunu belirtti ve Ödev 2'deki
gerçek sıklıkları ve `elektrikli_mi()` kodunu istedi.

**Kabul ettiklerim:** Öneri listesi (`<datalist>`, listede olmayan marka
da yazılabilir), otomatik seçim ve tablo/rozet isteklerinin 5. adıma
alınması.

**Değiştirdiklerim:** Aşağıdaki düzeltme.

### Adım 4 düzeltmesi — Ödev 2'deki elektrikli_mi() kuralları

**İstem:** Ödev 2'deki `EV_MARKALAR` (5 marka) ve `EV_MODELLER` (36 model)
listelerini ve Python kodunu verdim. Marka EV markasıysa ya da model adı EV
modellerinden birini içeriyorsa elektrikli sayılsın; 3 karakter ve daha kısa
model adları tam kelime, uzunlar metin içinde eşleşsin; Python ile birebir
aynı davransın. Model alanı değişince de otomatik seçim çalışsın. Marka
listesinin başlığı "en sık 20" değil "Yaygın markalar" olsun.

**Öneri / yapılanlar:**
- `markalar.js`: `EV_MARKALAR`, `EV_MODELLER`, `evModeliBul()`,
  `elektrikliNedeni()` (neden elektrikli sayıldığını döndürür) ve
  `elektrikliMi()`. `SIK_MARKALAR` → `YAYGIN_MARKALAR` olarak değiştirildi.
- Python'daki `str.split()` boş metinde `[]` döndürür, JavaScript'teki
  `split()` ise `['']`; birebir aynı olsun diye boş parçalar ayıklandı.
- Python ile karşılaştırma testi: 2.075 marka/model girdisi (özel durumlar,
  36 modelin kendisi ve 2.000 rastgele birleşim) iki tarafta da çalıştırıldı;
  **farklı sonuç: 0**.
- Form: marka ya da model değişince kural çalışıyor; altında nedeni yazıyor
  ("TESLA yalnızca elektrikli araç ürettiği için…" / "Model adı MACH-E
  içerdiği için…").
- Hata düzeltmesi: elektrikli alanının kaynağı artık takip ediliyor
  (varsayılan / otomatik / kullanıcı). Kullanıcı "Hayır"ı kendisi seçip sonra
  TESLA yazarsa seçimi artık değiştirilmiyor.

**Gözlem (değiştirilmedi):** Uzun adlar metin içinde arandığı için
"THUNDERBOLT" gibi bir model adı "BOLT" yüzünden elektrikli sayılır. Bu
Python kuralının da davranışı; birebir uyum istendiği için korundu.

**Kabul ettiklerim:** Tamamı. Formu tarayıcıda denedim, çalışıyor.

**Değiştirdiklerim:** Değişiklik yok.

---

## Plan notu — 2. aşama: Türkçe şikayetler için çeviri

**İstem:** 2. aşamada Türkçe şikayetler için Chrome Translator API ile
çeviri paneli eklenecek. Kayıt yapısı buna hazır tutulsun; şimdilik bir şey
değiştirilmesin, sadece plan notu eklensin.

**Plan:**
- Kayda iki alan eklenecek: `dil` (`"tr"` / `"en"`) ve `metinIngilizce`
  (Türkçe metnin çevirisi; İngilizce kayıtlarda boş).
- Eklemeler geriye uyumlu: bu alanları olmayan eski kayıtlar `dil: "en"`
  sayılır, model `metinIngilizce ?? metin` ile çalışır. Bu yüzden LocalStorage
  anahtarını v2'ye taşımak gerekmeyecek.
- Etkilenecek yerler: `alanlariTemizle()` (yeni alanlar), `formuDogrula()`
  (Türkçe metne izin verilecek), formdaki Türkçe karakter uyarısı (çeviri
  panelini açan tetikleyiciye dönüşebilir).
- Chrome Translator API yalnızca destekleyen Chrome sürümlerinde var; API
  yoksa panel gizlenmeli ve kullanıcı İngilizce metin girmeye yönlendirilmeli.

---

## Adım 5 — Şikayet tablosu, rozetler, silme ve örnek veriler

**İstem:** "5. adıma geç." (4. adımda istediğim tablo/rozet özellikleri
bu adıma alınmıştı: uzun metinlerde ilk 100 karakter, tıklayınca tamamı;
Elektrik sistemi rozeti farklı bir ikonla öne çıksın; örnek veri butonu.)

**Öneri / yapılanlar:**
- `SistemRozeti.jsx`: sisteme göre renkli rozet. Elektrik sistemi şimşek
  ikonlu, daha koyu çerçeveli ve kalın yazılı. İkon `sistemler.js`'de
  `ikon: 'simsek'` alanıyla tanımlanıyor; başka sisteme ikon eklemek tek
  satır. Tanınmayan bir sistem değeri gelirse gri rozetle gösteriliyor.
- `SikayetListesi.jsx`: Şikayet, Araç, EV, Sistem, Tarih sütunları.
  - 100 karakterden uzun metinler kısaltılıp "devamı" ile gösteriliyor;
    tıklayınca tamamı açılıyor, tekrar tıklayınca kısalıyor. Metin bir buton
    olduğu için klavyeyle de açılabiliyor (`aria-expanded`).
  - Silme iki adımlı: "Sil" → satırda "Emin misiniz? Evet, sil / Vazgeç".
    Tarayıcının `confirm()` penceresi yerine satır içi onay seçildi.
  - Örnek kayıtlar metnin başında küçük "örnek" etiketiyle görünüyor.
  - Boş liste mesajı; dar ekranda tablo yatay kayıyor.
- `ornekSikayetler.js`: her sistemden bir tane, 10 örnek şikayet. Metinler
  gerçek NHTSA kaydı değil, NHTSA üslubunda yazıldı (dosyada belirtildi).
  Elektrikli bilgisi yüklenirken `elektrikliMi()` ile hesaplanıyor (3'ü EV).
- "Örnek veri yükle" butonu örnekleri `kaynak: 'ornek'` ile ekliyor;
  örnek varken buton "Örnek verileri kaldır"a dönüşüyor (iki kez yükleyip
  kopya oluşmasın diye). Hook'a `kaynagaGoreSil()` eklendi.
- Kontrol: Ödev 2 modeli 10 örnek metnin hepsinde seçilen sistemle aynı
  tahmini verdi (10/10). Örnekler kolay ve açık metinler olduğu için bu
  modelin başarısı hakkında bilgi vermez; `model.js` ile `etiketeGoreBul()`
  zincirinin birlikte çalıştığını gösterir.
- Tablo, örnekler ve sınır durumlarla render edilip kontrol edildi.

**Kabul ettiklerim:** Adımın tamamı, olduğu gibi.

**Değiştirdiklerim:** Değişiklik yok.

---

## Adım 6 — Sistem filtresi ve metinde arama

**İstem:** "6. adıma geç."

**Öneri / yapılanlar:**
- `src/utils/filtre.js` (React'ten bağımsız, test edildi):
  - `aramaKelimeleri()`: arama metnini küçük harfli kelimelere ayırır.
  - `sikayetleriSuz()`: sisteme göre süzer; aranan kelimelerin HEPSİ
    metinde geçmeli, sıra önemsiz. "engine stall" → "the engine suddenly
    stalled" ile eşleşir. Kelime parçası da eşleşir ("brake" → "brakes").
  - `sistemSayilari()`: filtre listesinde her sistemin yanında kayıt sayısı.
  - `eslesmeAraliklari()` ve `vurguParcalari()`: eşleşen yerleri vurgulamak
    için. Çakışan eşleşmeler birleştirilir.
- Tabloya filtre çubuğu eklendi: arama kutusu, sistem listesi ("Motor (2)"
  gibi sayılarla), filtre varken "Filtreleri temizle". Başlıkta "4 / 11"
  biçiminde görünen/toplam sayı; sonuç yoksa ayrı bir mesaj.
- Aranan kelimeler metinde sarı ile vurgulanıyor. Kelime metnin kısaltılmış
  (ilk 100 karakter) kısmında görünmüyorsa satır kendiliğinden açılıyor;
  kullanıcı yine tıklayarak kapatabiliyor.
- Süzülmüş liste state'te tutulmuyor, her render'da hesaplanıyor. Filtreler
  yalnızca tabloyu etkiliyor; özet kartları (8. adım) tüm kayıtları gösterecek.
- Bilinen sınır: "İ" gibi küçük harfe çevrilince uzunluğu değişen
  karakter içeren metinlerde arama çalışıyor ama vurgulama yapılmıyor
  (yanlış yeri vurgulamamak için). İngilizce metinlerde bu durum olmaz.

**Kabul ettiklerim:** Adımın tamamı, olduğu gibi.

**Değiştirdiklerim:** Değişiklik yok.

---

## Adım 7 — Düzenleme

**İstem:** "7. adıma geç." (Planlamada kararım: kayıt üstteki forma
yüklensin, buton "Güncelle" olsun.)

**Öneri / yapılanlar:**
- Tabloda her satıra "Düzenle" butonu eklendi. Tıklanınca kayıt üstteki
  forma yükleniyor, sayfa forma kayıyor ve imleç metne geliyor. Düzenlenen
  satır mavi vurgulanıyor ve "Düzenleniyor" yazıyor.
- Form düzenlemede: başlık "Şikayeti düzenle", butonlar "Güncelle" ve
  "Vazgeç"; Esc tuşu da vazgeçiyor. Güncellemeden sonra form boş hâle
  dönüyor ve "Şikayet güncellendi." mesajı görünüyor.
- Ekleme ve düzenleme aynı formu ve aynı doğrulama kurallarını kullanıyor.
- Teknik tercih: forma kayıt `key` ile yükleniyor. Düzenlenecek kayıt
  değişince form baştan kuruluyor ve başlangıç değerlerini bir kez alıyor;
  `useEffect` ile kopyalama yapılmadığı için eski kaydın değerleri yenisine
  karışamıyor.
- App yalnızca düzenlenen kaydın kimliğini tutuyor; kayıt listeden
  bulunuyor. Düzenleme sırasında kayıt silinirse ya da örnekler kaldırılırsa
  form kendiliğinden "Yeni şikayet" hâline dönüyor.
- Elektrikli alanı: kayıttaki değer marka/model kuralıyla uyumluysa
  "otomatik" sayılıyor; uyumsuzsa (ör. TESLA ama "Hayır") kullanıcının
  bilerek yaptığı seçim sayılıyor ve düzenlemede kural bu seçime dokunmuyor.
- Örnek kayıt düzenlenirse `kaynak: "ornek"` olarak kalıyor ve formda bu
  belirtiliyor ("Örnek verileri kaldır" ile birlikte silinir).
- Form düzenleme modunda farklı kayıtlarla render edilip kontrol edildi.

**Kabul ettiklerim:** Adımın tamamı. Tarayıcıda denedim, çalışıyor.

**Kararım — düzenlenen örnek kayıt örnek olarak kalır:** Yapay zekâ bu
noktayı açık bıraktı ve düzenlenen örneğin kullanıcı kaydına dönüşmesinin
de tek satırlık bir değişiklik olduğunu söyledi. Ben örnek olarak kalmasına
karar verdim. Gerekçem: `kaynak` alanı verinin nereden geldiğini gösterir.
Metin örnek veriden geliyor; düzenlemek kaydın kaynağını değiştirmez.
Kaynak değişseydi örneklerle kullanıcı verisi birbirine karışırdı ve
"Örnek verileri kaldır" düzenlenmiş örnekleri geride bırakırdı.
Kod değişmedi.

---

## Adım 8 — Özet kartları

**İstem:** "8. adıma geç."

**Öneri / yapılanlar:**
- `src/utils/istatistik.js` (React'ten bağımsız, test edildi):
  `ozetHesapla()` toplam, örnek sayısı, EV sayısı ve oranı, en sık sistemi
  hesaplıyor; `yuzdeYaz()` oranı Türkçe biçimde yazıyor ("%33,3").
  Değerler saklanmıyor, her seferinde kayıtlardan hesaplanıyor.
- `OzetKartlari.jsx`: formun üstünde üç kart.
  - Toplam şikayet; altında kaç tanesinin kullanıcı, kaçının örnek olduğu.
  - EV şikayet oranı; altında "11 şikayetin 3 tanesi elektrikli araç".
  - En sık sistem: rozetle, altında şikayet sayısı ve oranı.
  - Kayıt yokken "—" ve "Henüz kayıt yok".
- Kartlar tablo filtrelerinden etkilenmiyor, tüm kayıtları özetliyor.
- Tanınmayan sistem değerli (bozuk) kayıtlar en sık sistem sayımına
  katılmıyor, toplamda sayılıyor.

**Plandan sapma — eşitlik durumu:** Planda "eşitlikte listedeki ilk sistem
gösterilir" denmişti. Uygulamada bu yanıltıcı çıktı: 10 örnek kaydın her
biri farklı sistemden olduğu için kart tek başına "Motor" gösterirdi.
Bunun yerine eşit sistemlerin hepsi gösteriliyor: 3'e kadar rozetle,
daha fazlaysa "10 sistem eşit" ve altında sistem adları.

**Kabul ettiklerim:** Adımın tamamı, eşitlikte tüm sistemlerin
gösterilmesi kararı dahil. Tarayıcıda denedim.

**Değiştirdiklerim:** Değişiklik yok.

---

## Adım 9 — Son düzenlemeler ve yayın öncesi kontroller

**İstem:** "9. adıma geç."

**Öneri / yapılanlar:**
- Mobil görünüm: dar ekranda tablonun Tarih sütunu gizleniyor ve tablonun
  en küçük genişliği azaltıldı (daha az yatay kaydırma). Boşluksuz çok uzun
  metinler (ör. bağlantılar) hücreyi taşırmadan satır kırıyor. Kartlar,
  form ve filtre çubuğu dar ekranda alt alta diziliyor.
- Boş durumlar gözden geçirildi: kayıt yok, filtreye uyan kayıt yok ve
  kartlarda "—" mesajları önceki adımlarda vardı.
- Sayfanın altına not eklendi: veriler yalnızca bu tarayıcıda saklanır,
  başka cihazda görünmez.
- Vite logosu yerine uygulamaya özel favicon (büyüteç + şimşek), sayfa
  açıklaması (`meta description`) ve tema rengi eklendi.
- README güncellendi: özellikler, klasör yapısı, kayıt yapısı, yayınlama.
- Kontroller:
  - Lint uyarısız, build hatasız.
  - Netlify benzeri temiz kurulum: proje `node_modules` olmadan ayrı bir
    klasöre kopyalanıp `npm ci` + `npm run build` çalıştırıldı, başarılı.
  - `npm run preview` ile derleme sunuldu; sayfa, favicon ve model
    dosyaları (2. aşama için `dist/model/` içinde) 200 ile yüklendi.
- Not: Yerelde Node 24 kullanıldı; Netlify'da Node 22 ayarlı. Vite 8 her
  ikisini de destekliyor, ama Node 22 ile ayrıca denenmedi.

**Kabul ettiklerim:** Adımın tamamı. Mobil görünümü kontrol ettim.
1. aşama tamamlandı.

**Değiştirdiklerim:** Değişiklik yok. Netlify'a yayını 2. aşamadan sonra
yapacağım.

---

# 2. AŞAMA — Modelin bağlanması

## Planlama

**İstem:** `model_donusumu/README.md` ve `model.js`'in okunup modelin nasıl
çalıştığının kısaca anlatılmasını istedim. Ardından: model açılışta bir kez
yüklensin (gösterge ve hata durumunda elle çalışma); metin yazıldıkça
gecikmeyle ya da "Sistemi tahmin et" butonuyla tahmin yapılsın, sonuç
`etiketeGoreBul()` ile sistem alanına otomatik yazılsın ama kullanıcı
değiştirebilsin; en olası 3 sistem göreli skor çubuğuyla (yüzde değil)
gösterilsin; destekleyen kelimeler etiket olarak gösterilsin; kayda
`tahminSistem` eklensin ve kullanıcı modelin önerisini değiştirdiyse
tabloda "model: Motor" gibi bir işaret çıksın. Koddan önce plan istedim.

**Öneri:**
- Yapay zekâ doğrulama betiğini (`dogrula.mjs`) yeniden çalıştırdı:
  1.613 metinde sınıf farkı 0, en büyük skor farkı 0,0002, tahmin ~0,6 ms.
- Gözlemler: model anlamsız ya da Türkçe metne de bir sınıf veriyor
  (karakter n-gramları bir şeyle eşleşiyor); test verisindeki 113 "gerçek"
  parçanın 65'inde en yüksek skor negatif; destekleyen ikili terimler stop
  words atıldıktan sonra kurulduğu için "pedal went" gibi görünüyor;
  `modeliYukle()` `r.ok` kontrolü yapmıyor.
- Sistem alanı elektrikli alanıyla aynı mantıkla: kullanıcı elle seçene
  kadar model doldurur; elle seçince model dokunmaz, "Uygula" ile önerisine
  dönülebilir. `tahminSistem` kayıt anında son metinle yeniden hesaplanır.
- Göreli skor çubuğu: 10 sistemin en düşük–en yüksek skoruna göre; olasılık
  gibi okunmasın diye softmax/yüzde kullanılmaz, yanında ham skor yazar.
- 5 alt adım: 2.1 `useModel` + gösterge, 2.2 `utils/tahmin.js`,
  2.3 formda tahmin, 2.4 `TahminPaneli`, 2.5 tablo işareti.

**Kararlarım:**
1. Belirsizlik notu ("model kararsız") şimdilik gösterilmeyecek.
2. Yazarken otomatik tahmin metin 20 karakteri geçince başlayacak
   (buton her uzunlukta çalışır).
3. Eski kayıtlara geriye dönük `tahminSistem` yazılmayacak; alan "kayıt
   sırasında model ne dedi" bilgisini taşıyacak.
4. `model.js`'e dokunulmayacak; `r.ok` kontrolü hook'ta yapılacak.

**Açık konu — güven eşiği:** Test verisindeki "113 gerçek parça" notebook
çıktılarından otomatik toplandı ve içinde şikayet olmayan satırlar da var;
bu yüzden negatif skor oranı gerçek şikayetlerde daha düşük olabilir.
Gerçek bir güven eşiğini ileride Ödev 2 test kümesinden (skor ile doğruluk
ilişkisine bakarak) hesaplayacağım. O zamana kadar arayüzde belirsizlik
notu yok.

---

## Adım 2.1 — Modelin yüklenmesi ve durum göstergesi

**İstem:** "2.1. adımla başla."

**Öneri / yapılanlar:**
- `src/hooks/useModel.js`: model uygulama açılınca bir kez yükleniyor;
  `asama` ('yukleniyor' / 'hazir' / 'hata'), `model`, `hata`, `tekrarDene`
  döndürüyor.
  - `r.ok` kontrolü için dosyalar hook'ta indiriliyor ve `model.js`'deki
    `modeliKur()` ile kuruluyor. (`modeliYukle()` kendi içinde indirdiği
    için cevabı kontrol etme imkânı vermiyor; `model.js` değiştirilmedi.)
  - Anlaşılır hata mesajları: HTTP hatası, ağ hatası, JSON olmayan cevap
    (ör. dosya yokken index.html dönmesi) ve model.bin boyutunun model.json
    ile uyuşmaması (iki dosya farklı sürümden gelirse sessizce yanlış tahmin
    yerine açık hata).
  - Geliştirme modunda (StrictMode) efekt iki kez çalışsa da model bir kez
    indiriliyor (ortak promise). Hata olursa ortak promise siliniyor, böylece
    "Tekrar dene" gerçekten yeniden indiriyor.
- `src/components/ModelDurumu.jsx`: formun başlığında küçük gösterge:
  "Model yükleniyor…" (dönen simge), "Model hazır" ya da "Model yüklenemedi,
  sistemi elle seçin" + "Tekrar dene". Form her durumda elle çalışıyor.
- Test: yükleyici küçük bir yerel test sunucusuna karşı 5 senaryoyla
  denendi (başarılı yükleme ve tahmin, 404, JSON yerine HTML, kesik
  model.bin, ağ yok); hepsi beklenen sonucu verdi.

**Kabul ettiklerim:** Adımın tamamı. Tarayıcıda "Model hazır" göründü.

**Değiştirdiklerim:** Değişiklik yok.

---

## Adım 2.2 — Tahmin yardımcıları (utils/tahmin.js)

**İstem:** "2.2'ye geç."

**Öneri / yapılanlar:**
- `sistemiTahminEt(model, metin)`: `model.js`'deki `tahminEt()`'i çağırıp
  sonucu uygulamanın biçimine çeviriyor: önerilen sistem (NHTSA değeri),
  en olası 3 sistem (`deger`, `etiket`, ham `skor`, çubuk için `goreli`) ve
  destekleyen terimler. Model yoksa, metin boşsa ya da metinden hiç özellik
  çıkmadıysa `null` dönüyor.
- Model sınıfı `etiketeGoreBul()` ile bulunamazsa açık hata veriyor; model
  ile `sistemler.js` uyuşmazsa sessizce yanlış sistem yazılmasın diye.
- `goreliSkorlar()`: çubuk uzunlukları 10 sistemin en düşük–en yüksek
  skoruna göre (en yüksek 1, en düşük 0). Yalnızca ilk 3'e göre ölçeklense
  üçüncü sistem hep sıfır görünürdü. Olasılık değildir.
- `skorYaz()`: ham skoru işaretli Türkçe biçimde yazıyor ("+1,88").
- `otomatikTahminYapilirMi()`: kararım gereği 20 karakter (formdaki en az
  uzunluk sabiti `METIN_EN_AZ` kullanıldı, iki kural ayrışmasın diye).
- Test (gerçek modelle): 10 örnek metnin hepsinde öneri beklenen sistem,
  ilk çubuk tam, sıralama azalan; sarmalayıcı ham model sonucunu
  değiştirmiyor; boş metin, yalnız noktalama ve model yokken `null`.

**Kabul ettiklerim:** Adımın tamamı, olduğu gibi.

**Değiştirdiklerim:** Değişiklik yok. (2.1'in commit mesajı yanlışlıkla yer
tutucu metinle girmişti; yapay zekâ fark etti, `git commit --amend` ile
düzelttim.)

---

## Adım 2.3 — Formda tahmin ve sistem alanının otomatik dolması

**İstem:** "2.3'e geç."

**Öneri / yapılanlar:**
- Metin 20 karakteri geçince, yazma durduktan 400 ms sonra tahmin
  yapılıyor. Metin kısalırsa öneri temizleniyor; ekrandaki öneri her zaman
  ekrandaki metne ait.
- "Sistemi tahmin et" butonu (Sistem alanının yanında) beklemeden ve her
  uzunlukta tahmin ediyor. Model hazır değilse ya da metin boşsa pasif.
- Sistem alanı: kullanıcı listeden seçene kadar modelin önerisini izliyor
  (açık mavi zemin, altında "Model önerdi."). Kullanıcı seçince model
  dokunmuyor; altında "Modelin önerisi: Frenler · Uygula" görünüyor.
- Teknik tercih: tahmin ve sistem değeri state'e kopyalanmıyor, her
  render'da model + metin + kullanıcı seçiminden hesaplanıyor (tahmin ~1 ms).
  Öneriyi alana yazan bir `useEffect` yok; yalnızca gecikme için bir
  zamanlayıcı var.
- Kayıt: `tahminSistem` kaydet anında son metinle yeniden hesaplanıyor;
  kullanıcı yazıp beklemeden kaydederse de doğru tahmin giriyor. Model
  yoksa ve düzenlemede metin değişmediyse kayıttaki tahmin korunuyor.
  `alanlariTemizle()` geçersiz değerleri `null` yapıyor.
- Düzenleme: kayıt açılınca tahmin hemen yapılıyor. Kayıttaki sistem
  modelin önerisinden farklıysa kullanıcının seçimi sayılıp korunuyor.
  Model yüklenemese de kayıttaki sistem kaybolmuyor.
- Türkçe metinde öneri altında "öneri güvenilir değil" uyarısı.
- Yardımcılar `tahmin.js`'e eklendi: `gecerliSistem()`,
  `baslangicSistemKaynagi()`, `guvenliTahmin()`.

**Test:** jsdom ile (yalnızca geçici klasöre kuruldu, projeye eklenmedi)
form gerçek modelle 18 senaryoda denendi: gecikme, kısa metin, kullanıcı
seçimi ve "Uygula", beklemeden kaydetme, buton, düzenleme, model yokken
çalışma, Türkçe metin. İlk çalıştırmada bir hata bulundu: kullanıcı önce
bir sistem seçip sonra "Uygula" ile öneriye dönüp metni silerse eski seçimi
geri geliyordu. Alan modele bırakılırken eski seçim de silinecek şekilde
düzeltildi; 18/18 geçti.

**Kabul ettiklerim:** Adımın tamamı. Otomatik tahmini tarayıcıda denedim.

**Değiştirdiklerim:** Değişiklik yok.

---

## Adım 2.4 — Tahmin paneli

**İstem:** "2.4'e geç."

**Öneri / yapılanlar:**
- `src/components/TahminPaneli.jsx`: formun alt kısmında, Kaydet butonunun
  üstünde. Tahmin yoksa (model hazır değil, metin kısa) görünmüyor.
  - En olası 3 sistem: sıra, Türkçe ad, göreli skor çubuğu ve ham skor
    ("+1,88"). İlk sistemin çubuğu mavi ve tam; diğerleri gri. Çubuk
    10 sistemin en düşük–en yüksek skoruna göre; en düşük skor da görünsün
    diye en az %2. Altında "Skorlar olasılık değildir" açıklaması.
  - Formda seçili sistemin satırında "(seçili)" yazıyor; kullanıcı modelin
    2. önerisini seçerse işaret oraya geçiyor, sıralama değişmiyor.
  - Destekleyen kelimeler: kazanan sistemi destekleyen kelime terimleri
    etiket olarak; üzerine gelince katkısı görünüyor. Yoksa kararın karakter
    parçalarına ve sabit terime dayandığı yazıyor.
- Çubuk genişliği veriden geldiği için satır içi stil kullanıldı (Tailwind
  dinamik sınıf üretemez). Dar ekranda sütunlar daraltıldı; 320 px'de de
  çubuğa yer kalıyor.
- Test (jsdom, gerçek modelle): 8 senaryo (panelin görünüp kaybolması,
  sıralama ve skorların modelle aynı olması, çubuk genişlikleri, kelimeler,
  "(seçili)" işareti). 2.3'ün 18 testi de yeniden geçti.

**Kabul ettiklerim:** Adımın tamamı. Paneli tarayıcıda denedim.

**Değiştirdiklerim:** Değişiklik yok.

---

## Adım 2.5 — Tabloda "model: …" işareti

**İstem:** "2.5'e geç."

**Öneri / yapılanlar:**
- Tabloda, kayıttaki sistem modelin önerisinden (`tahminSistem`) farklıysa
  rozetin altında küçük gri "model: Frenler" yazısı; üzerine gelince
  açıklaması görünüyor. Tahmini olmayan kayıtlarda (eski kayıtlar, örnekler,
  model yüklenemeden girilenler) işaret çıkmıyor.
- README 2. aşama özellikleri ve `tahminSistem` alanıyla güncellendi.
- Uçtan uca test (jsdom, gerçek model dosyaları sahte `fetch` ile, gerçek
  LocalStorage): model yüklenir → şikayet yazılır → Motor seçilir → kaydedilir
  → tabloda "model: Frenler"; öneri kabul edilen kayıtta işaret yok;
  LocalStorage'da `tahminSistem` var; örneklerde işaret yok; düzenlemede
  "Uygula" ile işaret kalkıyor, başka sistem seçilince geri geliyor.
  8/8 geçti; 2.3 (18) ve 2.4 (8) testleri de yeniden geçti.
- Test dosyaları projeye eklenmedi (geçici klasörde).

**Kabul ettiklerim:** Adımın tamamı. 2. aşama tamamlandı.

**Değiştirdiklerim:** Değişiklik yok.

---

## Adım A — Testlerin projeye eklenmesi

**İstem:** jsdom geliştirme bağımlılığı olarak kurulsun, üç test dosyası
`tests/` klasörüne konsun ve `npm test` ile çalışsın; `dogrula.mjs` de
`npm test`'e dahil olsun; README'ye test bölümü eklensin. (Aynı istemde
çeviri paneli de istendi; onun için önce plan istendi, aşağıda ayrı bölüm.)

**Öneri / yapılanlar:**
- `jsdom@26` geliştirme bağımlılığı olarak kuruldu (testlerin geçici
  klasörde kullandığı sürüm).
- `tests/ortam.mjs`: üç testin ortak kurulumu (jsdom ile sahte tarayıcı,
  Vite ile bileşen yükleme, gerçek model), kullanıcı etkileşimleri (yaz,
  seç, tıkla, gönder, bekle) ve sonuç toplama. Bir kontrol bile başarısızsa
  çıkış kodu 1 oluyor.
- `tests/form_tahmin.test.mjs` (18), `tests/tahmin_paneli.test.mjs` (8),
  `tests/uctan_uca.test.mjs` (8) ortak kuruluma taşındı.
- `npm test`: `dogrula.mjs` + üç test sırayla; biri başarısız olursa durur.
- README'ye test bölümü (dosyalar ve ne test ettikleri) eklendi.

**Taşırken bulunan sorun:** Uçtan uca test bir satırı "brake pedal" metniyle
arıyordu; örnek veriler yüklendikten sonra neredeyse aynı metinli bir örnek
kayıt da bulunduğu için yanlış satırı seçti ve test başarısız oldu. Sorun
uygulamada değil testteydi; teste örneklerde geçmeyen kendine özgü bir metin
verildi. Sonuç: `npm test` başarılı (sınıf farkı 0; 18/18, 8/8, 8/8).

**Kabul ettiklerim:** Adımın tamamı.

**Değiştirdiklerim:** Değişiklik yok.

---

## Adım B — Türkçe çeviri paneli ve dil tespiti

**İstem:** Chrome Translator API ile Türkçe → İngilizce çeviri (önce
`Translator.availability()` ile tr→en desteği kontrolü); Türkçe metinde
"İngilizceye çevir" butonu; çeviri orijinalin altında düzenlenebilir kutuda
ve model çeviriyle tahmin yapsın; kayda `dil` ve `metinIngilizce`; eski
kayıtlar İngilizce sayılsın; API yoksa buton gizlenip not çıksın; dil paketi
inerken ilerleme göstergesi. Koddan önce plan istedim.

**Öneri (plan):**
- Yapay zekâ Chrome belgelerini okudu (Mayıs 2025 tarihli; değişmiş
  olabileceği belirtildi): API yalnızca masaüstü Chrome/Edge 138+;
  `availability()` dört değer döndürüyor; gizlilik nedeniyle ilk kullanıma
  kadar her dil çifti "downloadable" görünüyor; indirme gerekiyorsa
  `create()` kullanıcı etkileşimi istiyor (bu yüzden yalnızca butona
  basınca çağrılıyor); çeviri cihaz içinde yapılıyor.
- Dil kararı için Türkçe karakter kuralı, tabloda TR etiketi, aramanın
  çeviride de araması, çevirisiz Türkçe kaydın engellenmemesi önerildi.

**Kararlarım:**
1. Çevirisiz Türkçe kayıt yapılabilsin (veri girişi engellenmesin).
2. Tabloda "TR" etiketi olsun, arama İngilizce çeviride de arasın.

**Değiştirdiklerim:**
3. **Dil tespiti yalnızca Türkçe karakter kuralına bırakılmadı.** Yapay
   zekâ "Türkçe karakter içermeyen Türkçe metin nadirdir" diyerek karakter
   kuralını önerdi. Bunu kabul etmedim. Gerekçem: Türkiye'de birçok kişi
   telefonda ya da İngilizce klavyede "fren pedali bosa dustu" gibi Türkçe
   karakter kullanmadan yazar; karakter kuralı bu metinleri İngilizce sayar,
   çeviri butonu çıkmaz ve model Türkçe metinle güvenilmez tahmin yapar.
   Kararım: Language Detector API varsa (Translator ile aynı Chrome
   sürümlerinde) o kullanılsın, yoksa karakter kuralına dönülsün; ayrıca
   her durumda kullanıcı dili elle seçebilsin.

**Yapılanlar:**
- `src/utils/ceviri.js`: Chrome API sarmalayıcıları. `ceviriDestegi()`
  (tr→en `availability()`), `cevirmenGetir()` (çevirmen bir kez oluşturulup
  yeniden kullanılıyor; indirme ilerlemesi bildiriliyor), `dilTespitEt()`
  (LanguageDetector; yoksa ya da hata olursa null). Her çağrı hata
  yakalamayla sarıldı.
- `src/utils/dil.js`: `otomatikDil()` (metin 20+ karakterse ve dedektör
  sonucu varsa o, yoksa karakter kuralı), `tespittenDil()` (güven 0,5'in
  altındaysa sonuç yok sayılır), `modelMetni()` (Türkçe metinde çeviri
  varsa model onu kullanır).
- `src/hooks/useCeviri.js`: destek durumu, indirme ilerlemesi, çeviri ve
  anlaşılır hata mesajları.
- `src/components/DilVeCeviri.jsx`: metnin altında "Metin dili: Türkçe
  (otomatik) · Metin İngilizce" satırı; elle seçimde "Otomatik algıla";
  "İngilizceye çevir", ilerleme çubuğu, düzenlenebilir "İngilizce metin
  (model bunu kullanır)" kutusu, orijinal değişince "Yeniden çevir" uyarısı
  (otomatik yeniden çevrilmez; kullanıcının düzeltmeleri silinmesin); API
  yoksa istenen not.
- Form: model ve kaydetme anındaki tahmin `modelMetni()` ile; kayda `dil`
  ve `metinIngilizce`; düzenlenen Türkçe kayıt kayıttaki dille açılıyor
  ("kayıttan"), yoksa bir yazım düzeltmesi dili sessizce değiştirip
  çeviriyi düşürebilirdi.
- `alanlariTemizle()`: `dil` yalnızca "tr"/"en" (yoksa "en");
  `metinIngilizce` yalnızca Türkçe metinde. LocalStorage anahtarı v1 kaldı.
- Tablo: "TR" etiketi; arama İngilizce çeviride de arıyor, yalnızca
  çeviride eşleşirse "(İngilizce çeviride eşleşti)" notu.
- `tests/ceviri.test.mjs` (26 kontrol, sahte Translator/LanguageDetector
  ile) `npm test`'e eklendi; tüm testler geçti.

**Bilinen sınırlar:**
- Gerçek Chrome'da dil paketinin inmesi, çeviri kalitesi ve dedektörün
  "fren pedali bosa dustu" gibi metinleri gerçekten Türkçe algılayıp
  algılamadığı testlerde değil, tarayıcıda denenmeli.
- Dedektör güven eşiği (0,5) belgelerin "güven düşükse bilinmiyor deyin"
  önerisine dayanıyor; Türkçe şikayetlerle kalibre edilmedi.

**Kabul ettiklerim:** _(onaydan sonra doldurulacak)_

**Değiştirdiklerim (uygulama sonrası):** _(onaydan sonra doldurulacak)_

---

## Metinlerin düzeltilmesi

**İstem:** Başlığın altındaki açıklamayı, `index.html` meta açıklamasını ve
sayfa altını (footer) yeniden yazdırdım. Metinleri kendim verdim:
- Alt başlık: "Sürücü anlatımından arızalı sisteme: Şikayet metninden araç
  sistemi tahmini ve arıza kaydı."
- Alt bilgi: tahminlerin yönlendirme amaçlı olduğu ve profesyonel teşhisin
  yerini almadığı; model ve verisi (NHTSA 2020–2024, TF-IDF + Linear SVM,
  test makro F1 0,897) ile NHTSA'yla bağlantı olmadığı; gizlilik (veriler
  yalnızca tarayıcıda, çeviri cihaz içinde); proje ve model eğitimi
  depolarına bağlantılar.

**Gerekçem:**
- Model arızanın nedenini değil, şikayetin hangi araç sistemiyle ilgili
  olduğunu tahmin ediyor. Eski metin bunu anlatmıyordu; yeni metin
  "arıza teşhisi" iddiasında bulunmadan ne yapıldığını söylüyor.
- İddialı olmayan, dürüst bir dil istedim: tahminlerin yönlendirme amaçlı
  olduğu, güvenlik sorunlarında servise başvurulması gerektiği ve
  uygulamanın NHTSA ile resmî bir bağı olmadığı açıkça yazılsın.

**Yapay zekânın katkısı:** Metinleri birebir uyguladı. Alt bilgideki
sayıları (makro F1 0,897; 2020–2024 verisi) model eğitim deposunun
README'sindeki test sonuçlarıyla karşılaştırıp doğruladı. Meta açıklamayı
alt başlıkla aynı cümleye çevirdi. Daha önce kaldırdığımız "Veriler yalnızca
bu tarayıcıda…" notu, yeni alt bilginin "Gizlilik" maddesine dönüştü.

**Kabul ettiklerim:** Değişikliğin tamamı.

**Değiştirdiklerim:** Metinler bana ait; yapay zekâ içerik önermedi.

// Türkçe çeviri paneli ve dil tespiti. Chrome'un Translator / LanguageDetector
// API'leri yerine davranışı test tarafından yönetilen sahteleri kullanılır.
import { butonlar, denetci, etkilesimler, ortamKur } from './ortam.mjs'

const o = await ortamKur()
const { bekle, yaz, tikla, gonder } = etkilesimler(o.act)
const { default: Form } = await o.yukle('/src/components/SikayetFormu.jsx')
const { default: Liste } = await o.yukle('/src/components/SikayetListesi.jsx')
const { testIcinSifirla } = await o.yukle('/src/utils/ceviri.js')
const { sistemiTahminEt } = await o.yukle('/src/utils/tahmin.js')
const { alanlariTemizle } = await o.yukle('/src/hooks/useSikayetler.js')
const t = denetci('Türkçe çeviri ve dil tespiti')

const TR = 'Fren pedalı boşa düştü ve araç kırmızı ışıkta duramadı.'
const TR_ASCII = 'fren pedali bosa dustu ve arac kirmizi isikta duramadi'
const EN = 'The brake pedal went to the floor and the car could not stop at the red light.'
const EN2 = 'The brake pedal sank and the vehicle rolled through the red light.'

// --- Sahte API'ler ---------------------------------------------------------

function apileriKaldir() {
  delete globalThis.Translator
  delete globalThis.LanguageDetector
  testIcinSifirla()
}

/** Sahte Translator: indirme ilerlemesi ve bitişi testten yönetilir */
function sahteCevirmen({ durum = 'downloadable', hata = null, ceviri = () => EN } = {}) {
  const k = { create: 0, cevrilen: [], secenekler: null, monitor: null, coz: null, red: null }
  globalThis.Translator = {
    async availability(secenekler) {
      k.secenekler = secenekler
      return durum
    },
    create(secenekler) {
      k.create++
      secenekler.monitor?.({ addEventListener: (_tip, fn) => (k.monitor = fn) })
      if (hata) return Promise.reject(hata)
      return new Promise((coz, red) => {
        k.coz = () => coz({ translate: async (m) => (k.cevrilen.push(m), ceviri(m)) })
        k.red = red
      })
    },
  }
  return {
    k,
    ilerlet: (oran) => o.act(async () => k.monitor({ loaded: oran })),
    bitir: () => o.act(async () => k.coz()),
  }
}

/** Sahte LanguageDetector: "fren" içeren metne Türkçe der */
function sahteDedektor({ guven = 0.95 } = {}) {
  globalThis.LanguageDetector = {
    availability: async () => 'available',
    create: async () => ({
      detect: async (m) =>
        m.includes('fren')
          ? [{ detectedLanguage: 'tr', confidence: guven }, { detectedLanguage: 'az', confidence: 0.03 }]
          : [{ detectedLanguage: 'en', confidence: 0.99 }],
    }),
  }
}

// --- Form yardımcıları -------------------------------------------------------

let sonKayit = null
async function kur(props = {}) {
  sonKayit = null
  await o.render(
    o.React.createElement(Form, {
      onKaydet: (k) => (sonKayit = k),
      onVazgec() {},
      modelDurumu: { asama: 'hazir', model: o.model, hata: null, tekrarDene() {} },
      ...props,
    }),
  )
  await bekle(10) // destek kontrolü (availability) tamamlansın
}
const form = () => o.kap.querySelector('form')
const anaMetin = () => form().querySelectorAll('textarea')[0]
const ingilizceKutusu = () => form().querySelectorAll('textarea')[1] ?? null
const metinVar = (parca) => form().textContent.includes(parca)
const buton = (yazi) => butonlar(form(), yazi)[0] ?? null
const DESTEK_YOK = 'Otomatik çeviri bu tarayıcıda desteklenmiyor'

try {
  // 1) API yok: karakter kuralı + elle seçim
  apileriKaldir()
  await kur()
  await yaz(anaMetin(), TR)
  await bekle(450)
  t.kontrol(
    'API yok: Türkçe karakterli metin Türkçe sayılıyor, destek yok notu çıkıyor, buton yok',
    metinVar('Metin dili: Türkçe (otomatik)') && metinVar(DESTEK_YOK) && !buton('İngilizceye çevir'),
  )
  await yaz(anaMetin(), TR_ASCII)
  await bekle(450)
  t.kontrol(
    'API yok: Türkçe karaktersiz metni karakter kuralı yakalayamıyor (İngilizce sayılıyor)',
    metinVar('Metin dili: İngilizce (otomatik)'),
  )
  await tikla(buton('Metin Türkçe'))
  t.kontrol('"Metin Türkçe" ile elle Türkçe seçiliyor', metinVar('Metin dili: Türkçe (elle seçildi)') && metinVar(DESTEK_YOK))
  await tikla(buton('Otomatik algıla'))
  t.kontrol('"Otomatik algıla" ile otomatiğe dönülüyor', metinVar('Metin dili: İngilizce (otomatik)'))

  // 2) Language Detector var
  apileriKaldir()
  sahteDedektor()
  await kur()
  await yaz(anaMetin(), TR_ASCII)
  await bekle(450)
  t.kontrol('Dedektör: Türkçe karaktersiz metin Türkçe algılanıyor', metinVar('Metin dili: Türkçe (otomatik)'))
  await yaz(anaMetin(), EN)
  await bekle(450)
  t.kontrol('Dedektör: İngilizce metin İngilizce', metinVar('Metin dili: İngilizce (otomatik)'))

  apileriKaldir()
  sahteDedektor({ guven: 0.3 })
  await kur()
  await yaz(anaMetin(), TR_ASCII)
  await bekle(450)
  t.kontrol('Dedektör güveni düşükse karakter kuralına dönülüyor', metinVar('Metin dili: İngilizce (otomatik)'))

  // 3) Translator: desteklenmiyor
  apileriKaldir()
  sahteCevirmen({ durum: 'unavailable' })
  await kur()
  await yaz(anaMetin(), TR)
  await bekle(450)
  t.kontrol('Translator "unavailable": buton yok, destek yok notu var', !buton('İngilizceye çevir') && metinVar(DESTEK_YOK))

  // 4) Translator: indirme + çeviri + tahmin + kayıt
  apileriKaldir()
  const c = sahteCevirmen()
  await kur()
  t.kontrol('tr→en desteği soruluyor', c.k.secenekler?.sourceLanguage === 'tr' && c.k.secenekler?.targetLanguage === 'en')
  await yaz(anaMetin(), EN)
  await bekle(450)
  t.kontrol('İngilizce metinde çeviri butonu yok', !buton('İngilizceye çevir') && !metinVar(DESTEK_YOK))
  await yaz(anaMetin(), TR)
  await bekle(450)
  t.kontrol(
    'Türkçe metin: "İngilizceye çevir" butonu var, çevirisiz öneri uyarısı var',
    buton('İngilizceye çevir') !== null && metinVar('çevirisiz öneri güvenilir değil'),
  )
  await tikla(buton('İngilizceye çevir'))
  await c.ilerlet(0.45)
  t.kontrol(
    'dil paketi inerken ilerleme göstergesi',
    metinVar('Dil paketi indiriliyor') && metinVar('%45') && form().querySelector('progress')?.value === 0.45,
  )
  await c.bitir()
  t.kontrol('çeviri düzenlenebilir kutuda', ingilizceKutusu()?.value === EN && c.k.cevrilen[0] === TR)
  await bekle(450)
  const beklenen = sistemiTahminEt(o.model, EN).sistem
  // Türkçe metin de "pedal" yüzünden Frenler çıkabilir; modelin çeviriyi
  // kullandığını destekleyen kelimelerdeki İngilizce "brake" gösterir.
  const kelimeler = [...form().querySelectorAll('section[aria-label="Model tahmini"] ul > li')].map((li) => li.textContent)
  t.kontrol(
    'model çeviriyle tahmin yapıyor, uyarı kalkıyor',
    form().querySelector('select').value === beklenen &&
      kelimeler.some((k) => k.includes('brake')) &&
      !metinVar('çevirisiz öneri güvenilir değil'),
    `${beklenen}; ${kelimeler.slice(0, 3).join(', ')}`,
  )

  await yaz(anaMetin(), `${TR} Tekrar oldu.`)
  t.kontrol('orijinal değişince "Yeniden çevir" uyarısı', metinVar('Orijinal metin çeviriden sonra değişti'))
  await tikla(buton('Yeniden çevir'))
  await c.bitir()
  t.kontrol(
    'yeniden çeviri aynı çevirmeni kullanıyor, uyarı kalkıyor',
    c.k.create === 1 && c.k.cevrilen.length === 2 && !metinVar('Orijinal metin çeviriden sonra değişti'),
  )

  await yaz(ingilizceKutusu(), EN2)
  await gonder(form())
  t.kontrol(
    'kayıt: dil tr, düzeltilmiş çeviri, tahmin çeviriden',
    sonKayit?.dil === 'tr' &&
      sonKayit?.metinIngilizce === EN2 &&
      sonKayit?.tahminSistem === sistemiTahminEt(o.model, EN2).sistem,
    `${sonKayit?.dil} / ${sonKayit?.tahminSistem}`,
  )

  // 5) Elle "Metin İngilizce" seçilirse çeviri kayda girmiyor
  await yaz(anaMetin(), TR)
  await bekle(450)
  await tikla(buton('İngilizceye çevir'))
  await bekle(10)
  await tikla(buton('Metin İngilizce'))
  await gonder(form())
  t.kontrol('elle İngilizce: dil en, metinIngilizce null', sonKayit?.dil === 'en' && sonKayit?.metinIngilizce === null)

  // 6) Çevirmen oluşturulamazsa: hata mesajı, form yine kaydediyor
  apileriKaldir()
  const izinYok = Object.assign(new Error('izin yok'), { name: 'NotAllowedError' })
  sahteCevirmen({ hata: izinYok })
  const asilHata = console.error
  console.error = () => {} // beklenen hata kaydı test çıktısını kirletmesin
  await kur()
  await yaz(anaMetin(), TR)
  await bekle(450)
  await tikla(buton('İngilizceye çevir'))
  await bekle(10)
  console.error = asilHata
  t.kontrol('çeviri hatası anlaşılır mesajla gösteriliyor', metinVar('dil paketini indirmeye izin vermedi'))
  await gonder(form())
  t.kontrol(
    'çevirisiz Türkçe kayıt yapılabiliyor (dil tr, metinIngilizce null)',
    sonKayit?.dil === 'tr' && sonKayit?.metinIngilizce === null && sonKayit?.sistem !== '',
  )

  // 7) Düzenleme: Türkçe kayıt ve eski kayıt
  apileriKaldir()
  sahteCevirmen({ durum: 'available' })
  const trKayit = {
    id: 'a', metin: TR_ASCII, dil: 'tr', metinIngilizce: EN, marka: '', model: '', modelYili: null,
    elektrikli: false, sistem: 'SERVICE BRAKES', tahminSistem: 'SERVICE BRAKES', kaynak: 'kullanici',
  }
  await kur({ duzenlenen: trKayit })
  t.kontrol(
    'düzenleme: Türkçe kayıt kayıttaki dille ve çevirisiyle açılıyor',
    metinVar('Metin dili: Türkçe (kayıttan)') && ingilizceKutusu()?.value === EN,
  )
  await gonder(form())
  t.kontrol('düzenleme: değiştirmeden güncelle, dil ve çeviri korunuyor', sonKayit?.dil === 'tr' && sonKayit?.metinIngilizce === EN)

  const eskiKayit = {
    id: 'b', metin: EN, marka: '', model: '', modelYili: null, elektrikli: false,
    sistem: 'SERVICE BRAKES', tahminSistem: null, kaynak: 'kullanici',
  }
  await kur({ duzenlenen: eskiKayit })
  await gonder(form())
  t.kontrol(
    'eski kayıt (dil alanı yok) İngilizce sayılıyor',
    metinVar('Metin dili: İngilizce') && sonKayit?.dil === 'en' && sonKayit?.metinIngilizce === null,
  )

  // 8) Kayıt temizleme
  const temiz = (a) => alanlariTemizle({ metin: 'x', sistem: 'ENGINE', ...a })
  t.kontrol(
    'alanlariTemizle: dil ve metinIngilizce kuralları',
    temiz({ dil: 'tr', metinIngilizce: '  hi  ' }).metinIngilizce === 'hi' &&
      temiz({ dil: 'en', metinIngilizce: 'hi' }).metinIngilizce === null &&
      temiz({ dil: 'tr', metinIngilizce: '   ' }).metinIngilizce === null &&
      temiz({}).dil === 'en' &&
      temiz({ dil: 'de' }).dil === 'en',
  )

  // 9) Tablo: TR etiketi ve İngilizce çeviride arama
  await o.render(
    o.React.createElement(Liste, {
      sikayetler: [
        { ...trKayit, id: 't1' },
        { ...eskiKayit, id: 'e1', metin: 'Engine stalled on the highway without warning.', sistem: 'ENGINE' },
      ],
      onSil() {}, onDuzenle() {}, duzenlenenId: null, ornekVar: false, onOrnekYukle() {}, onOrnekKaldir() {},
    }),
  )
  const satirlar = () => [...o.kap.querySelectorAll('tbody tr')]
  const trEtiketi = (satir) =>
    [...satir.querySelectorAll('td:first-child span')].some((s) => s.textContent.trim() === 'TR')
  t.kontrol('tabloda Türkçe kayıtta "TR" etiketi var, eski kayıtta yok', trEtiketi(satirlar()[0]) && !trEtiketi(satirlar()[1]))
  await yaz(o.kap.querySelector('input[type="search"]'), 'red light')
  t.kontrol(
    'İngilizce arama Türkçe kaydı çevirisinden buluyor',
    satirlar().length === 1 && satirlar()[0].textContent.includes('(İngilizce çeviride eşleşti)'),
  )
} finally {
  apileriKaldir()
  await o.kapat()
  t.bitir()
}

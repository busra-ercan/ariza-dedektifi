// Chrome'un yerleşik yapay zekâ API'leri: Translator ve LanguageDetector.
// - Yalnızca masaüstü Chrome/Edge 138+; Firefox, Safari ve mobilde yok.
// - Cihazın içinde çalışır; şikayet metni hiçbir sunucuya gönderilmez.
// - Dil paketi/model ilk kullanımda indirilir; indirme gerekiyorsa create()
//   ancak kullanıcı sayfayla etkileşime girdikten sonra çağrılabilir.
// Kaynak: developer.chrome.com/docs/ai/translator-api ve /language-detection
// (Mayıs 2025 tarihli). API değişebileceği için her çağrı hata yakalamayla sarıldı.

const KAYNAK_DIL = 'tr'
const HEDEF_DIL = 'en'

// --- Çeviri ---------------------------------------------------------------

let destekSozu = null

/** tr → en çeviri bu tarayıcıda mümkün mü? 'var' | 'yok' (sonuç sayfa boyunca saklanır) */
export function ceviriDestegi() {
  destekSozu ??= (async () => {
    if (!('Translator' in globalThis)) return 'yok'
    try {
      const durum = await globalThis.Translator.availability({
        sourceLanguage: KAYNAK_DIL,
        targetLanguage: HEDEF_DIL,
      })
      // 'downloadable' / 'downloading' da 'var' sayılır: dil paketi ilk çeviride iner
      return durum === 'unavailable' ? 'yok' : 'var'
    } catch {
      return 'yok'
    }
  })()
  return destekSozu
}

let cevirmenSozu = null

/**
 * Çevirmeni bir kez oluşturur ve sonraki çevirilerde yeniden kullanır.
 * ilerlemeBildir(oran): dil paketi inerken 0–1 arası oranla çağrılır.
 * ÖNEMLİ: Kullanıcı tıklamasının içinde, önünde başka bir await olmadan
 * çağrılmalı; indirme gerekiyorsa tarayıcı kullanıcı etkileşimi ister.
 */
export function cevirmenGetir(ilerlemeBildir) {
  if (!cevirmenSozu) {
    cevirmenSozu = globalThis.Translator.create({
      sourceLanguage: KAYNAK_DIL,
      targetLanguage: HEDEF_DIL,
      monitor(m) {
        m.addEventListener('downloadprogress', (olay) => ilerlemeBildir?.(olay.loaded))
      },
    }).catch((hata) => {
      cevirmenSozu = null // başarısızsa bir sonraki denemede yeniden oluşturulsun
      throw hata
    })
  }
  return cevirmenSozu
}

// --- Dil tespiti ------------------------------------------------------------

let dedektorSozu = null
let dedektorYok = false

/**
 * Metnin dilini Language Detector ile bulur: { dil: 'tr', guven: 0.97 }.
 * API yoksa, kullanılamıyorsa ya da hata olursa null (çağıran taraf
 * Türkçe karakter kuralına döner).
 */
export async function dilTespitEt(metin) {
  if (dedektorYok || !('LanguageDetector' in globalThis)) return null
  try {
    if (!dedektorSozu) {
      const durum = await globalThis.LanguageDetector.availability()
      if (durum === 'unavailable') {
        dedektorYok = true
        return null
      }
      // Model inecekse kullanıcı etkileşimi gerekir; tespit yazarken
      // tetiklendiği için genellikle sağlanır. Olmazsa sonraki denemede tekrar.
      dedektorSozu = globalThis.LanguageDetector.create().catch((hata) => {
        dedektorSozu = null
        throw hata
      })
    }
    const dedektor = await dedektorSozu
    const [ilk] = await dedektor.detect(metin) // en olasıdan en aza sıralı
    return ilk ? { dil: ilk.detectedLanguage, guven: ilk.confidence } : null
  } catch (hata) {
    console.warn('Dil tespiti yapılamadı, karakter kuralı kullanılacak:', hata)
    return null
  }
}

/** Yalnızca testler için: saklanan sonuçları sıfırlar. */
export function testIcinSifirla() {
  destekSozu = null
  cevirmenSozu = null
  dedektorSozu = null
  dedektorYok = false
}

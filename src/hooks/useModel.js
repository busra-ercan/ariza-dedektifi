import { useCallback, useEffect, useState } from 'react'
import { modeliKur } from '../utils/model.js'

// ---------------------------------------------------------------------------
// Model dosyalarını indirme
// model.js'deki modeliYukle() cevabın başarılı olup olmadığına (r.ok) bakmıyor.
// model.js doğrulanmış kod olduğu için değiştirilmedi; indirme burada, kontrollü
// yapılıyor ve dosyalar yine model.js'deki modeliKur() ile birleştiriliyor.
// ---------------------------------------------------------------------------

async function dosyaIndir(adres) {
  let cevap
  try {
    cevap = await fetch(adres)
  } catch {
    throw new Error(`${adres} indirilemedi (ağ bağlantısı yok ya da sunucuya ulaşılamıyor).`)
  }
  if (!cevap.ok) throw new Error(`${adres} indirilemedi (HTTP ${cevap.status}).`)
  return cevap
}

/**
 * model.json + model.bin dosyalarını indirir, kontrol eder ve modeli kurar.
 * taban: dosyaların bulunduğu adres (varsayılan: sitenin /model klasörü).
 * Test edilebilsin diye dışa aktarıldı.
 */
export async function modelDosyalariniYukle(taban = `${import.meta.env.BASE_URL}model`) {
  const [jsonCevabi, binCevabi] = await Promise.all([
    dosyaIndir(`${taban}/model.json`),
    dosyaIndir(`${taban}/model.bin`),
  ])

  let meta
  try {
    meta = await jsonCevabi.json()
  } catch {
    // Ör. dosya yoksa bazı sunucular 200 ile index.html döndürür
    throw new Error('model.json okunamadı (geçerli bir JSON değil).')
  }
  const bin = await binCevabi.arrayBuffer()

  // Boyut kontrolü: model.bin = her terim için 4 baytlık idf + sınıf başına 2 baytlık ağırlık.
  // İki dosya farklı model sürümlerinden gelirse sessizce yanlış tahmin yerine açık hata.
  const terimSayisi = meta.bloklar.reduce((toplam, b) => toplam + b.terimler.length, 0)
  const beklenen = 4 * terimSayisi + 2 * terimSayisi * meta.siniflar.length
  if (bin.byteLength !== beklenen) {
    throw new Error(
      `model.bin boyutu model.json ile uyuşmuyor (${bin.byteLength} bayt, beklenen ${beklenen}).`,
    )
  }

  return modeliKur(meta, bin)
}

// Aynı sayfada model yalnızca bir kez indirilir. Geliştirme modunda React
// efektleri iki kez çalıştırır (StrictMode); ortak söz (promise) sayesinde
// ikinci çağrı yeni indirme başlatmaz. Hata olursa söz silinir ki
// "Tekrar dene" gerçekten yeniden indirsin.
let ortakYukleme = null

function modeliGetir() {
  if (!ortakYukleme) {
    ortakYukleme = modelDosyalariniYukle().catch((hata) => {
      ortakYukleme = null
      throw hata
    })
  }
  return ortakYukleme
}

/**
 * Modeli uygulama açılınca bir kez yükler.
 * Döndürdükleri:
 *  asama      : 'yukleniyor' | 'hazir' | 'hata'
 *  model      : hazırsa model nesnesi (tahminEt'e verilir), değilse null
 *  hata       : hata mesajı ya da null
 *  tekrarDene : hata sonrası yeniden yükleme
 */
export function useModel() {
  const [durum, setDurum] = useState({ asama: 'yukleniyor', model: null, hata: null })
  const [deneme, setDeneme] = useState(0) // artınca efekt yeniden çalışır

  useEffect(() => {
    let gecersiz = false // bileşen kalkarsa geç gelen sonuç yok sayılır
    modeliGetir().then(
      (model) => {
        if (!gecersiz) setDurum({ asama: 'hazir', model, hata: null })
      },
      (hata) => {
        console.error('Model yüklenemedi:', hata)
        if (!gecersiz) setDurum({ asama: 'hata', model: null, hata: hata.message })
      },
    )
    return () => {
      gecersiz = true
    }
  }, [deneme])

  const tekrarDene = useCallback(() => {
    setDurum({ asama: 'yukleniyor', model: null, hata: null })
    setDeneme((d) => d + 1)
  }, [])

  return { ...durum, tekrarDene }
}

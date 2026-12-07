// Model çıktısını uygulamanın diline çeviren yardımcılar.
// React'ten bağımsız, test edilebilir. Modelin kendisi (model.js) değiştirilmez.

import { etiketeGoreBul } from '../data/sistemler.js'
import { tahminEt } from './model.js'
import { METIN_EN_AZ } from './dogrulama.js'

/**
 * Yazarken otomatik tahmin bu uzunluktan itibaren yapılır. Formdaki en az
 * metin uzunluğuyla aynı: kaydedilemeyecek kadar kısa metinde öneri anlamsız.
 * ("Sistemi tahmin et" butonu her uzunlukta çalışır.)
 */
export const OTOMATIK_TAHMIN_EN_AZ = METIN_EN_AZ

export function otomatikTahminYapilirMi(metin) {
  return metin.trim().length >= OTOMATIK_TAHMIN_EN_AZ
}

/**
 * Göreli skorlar: her skoru 10 sistemin en düşük–en yüksek aralığına yerleştirir.
 * En yüksek 1, en düşük 0 olur. Olasılık DEĞİLDİR; yalnızca çubuk uzunluğu içindir.
 * (LinearSVC skorları sınıra uzaklıktır, toplamları 1 etmez.)
 */
export function goreliSkorlar(skorlar) {
  const enDusuk = Math.min(...skorlar)
  const enYuksek = Math.max(...skorlar)
  const aralik = enYuksek - enDusuk
  // Tüm skorlar eşitse (pratikte olmaz) hepsine tam çubuk: hiçbiri öne çıkmaz
  if (aralik === 0) return skorlar.map(() => 1)
  return skorlar.map((s) => (s - enDusuk) / aralik)
}

/**
 * Metin için sistem tahmini yapar ve sonucu uygulamanın kullandığı biçime çevirir.
 * Model yoksa, metin boşsa ya da metinden hiç özellik çıkmadıysa null döner.
 *
 * Dönen nesne:
 *  sistem      : önerilen NHTSA değeri (ör. 'SERVICE BRAKES') — kayda yazılan
 *  ilk3        : [{ deger, etiket, skor, goreli }] en yüksekten düşüğe
 *  destekleyen : [{ terim, katki }] kazanan sistemi destekleyen kelime terimleri
 */
export function sistemiTahminEt(model, metin, { ilkK = 3 } = {}) {
  if (!model || metin.trim() === '') return null

  const sonuc = tahminEt(model, metin, { ilkK })
  if (sonuc.bosMu) return null

  // Çubuklar 10 sistemin tümüne göre ölçeklenir, yalnızca ilk 3'e göre değil;
  // yoksa üçüncü sistem her zaman sıfır uzunlukta görünürdü.
  const goreli = goreliSkorlar(sonuc.skorlar)

  const ilk3 = sonuc.ilkK.map((k) => {
    const sistem = etiketeGoreBul(k.sinif)
    if (!sistem) {
      // Model ile sistemler.js uyuşmuyor demektir; sessizce yanlış sistem yazılmasın
      throw new Error(`Modelin sınıfı sistemler.js'de yok: "${k.sinif}"`)
    }
    return { deger: sistem.deger, etiket: sistem.etiket, skor: k.skor, goreli: goreli[k.indeks] }
  })

  return {
    sistem: ilk3[0].deger,
    ilk3,
    destekleyen: sonuc.destekleyen.map(({ terim, katki }) => ({ terim, katki })),
  }
}

const skorBicimi = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'always',
})

/** Ham skoru Türkçe biçimde, işaretiyle yazar: 1.876 → "+1,88", -0.5 → "-0,50" */
export function skorYaz(skor) {
  return skorBicimi.format(skor)
}

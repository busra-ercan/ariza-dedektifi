// Özet kartlarının hesapları. React'ten bağımsız, test edilebilir.
// Değerler saklanmaz, her seferinde kayıtlardan hesaplanır; böylece
// kayıtlarla çelişmeleri mümkün değildir.

import { SISTEMLER } from '../data/sistemler.js'

/**
 * Döndürdüğü nesne:
 *  toplam        : kayıt sayısı
 *  ornekSayisi   : kaynak === 'ornek' olanlar
 *  evSayisi      : elektrikli araç şikayetleri
 *  evOrani       : evSayisi / toplam (0–1); kayıt yoksa null
 *  enSik         : { sistemler: ['ENGINE', ...], sayi, oran } ya da kayıt yoksa null.
 *                  Eşitlik varsa tüm eşit sistemler sistemler.js sırasıyla listelenir.
 */
export function ozetHesapla(sikayetler) {
  const toplam = sikayetler.length
  const ornekSayisi = sikayetler.filter((k) => k.kaynak === 'ornek').length
  const evSayisi = sikayetler.filter((k) => k.elektrikli === true).length

  const sayilar = new Map(SISTEMLER.map((s) => [s.deger, 0]))
  for (const k of sikayetler) {
    // Tanınmayan sistem değerleri (bozuk kayıt) sayılmaz
    if (sayilar.has(k.sistem)) sayilar.set(k.sistem, sayilar.get(k.sistem) + 1)
  }
  const enYuksek = Math.max(0, ...sayilar.values())
  const enSik =
    enYuksek === 0
      ? null
      : {
          sistemler: [...sayilar].filter(([, sayi]) => sayi === enYuksek).map(([deger]) => deger),
          sayi: enYuksek,
          oran: enYuksek / toplam,
        }

  return {
    toplam,
    ornekSayisi,
    evSayisi,
    evOrani: toplam === 0 ? null : evSayisi / toplam,
    enSik,
  }
}

const yuzdeBicimi = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 1 })

/** 0.333 → "%33,3" (Türkçede yüzde işareti sayının önüne gelir) */
export function yuzdeYaz(oran) {
  return oran === null ? '—' : yuzdeBicimi.format(oran)
}

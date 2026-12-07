// 10 araç sistemi.
// deger : NHTSA'daki İngilizce sistem adı. Kayıtlarda bu saklanır.
// etiket: Ekranda gösterilen Türkçe ad. Modelin (model.json → siniflar)
//         döndürdüğü adlarla HARFİ HARFİNE aynı olmalı; değiştirmeyin.
// rozet : Rozet renkleri. Tailwind v4 sınıfları kaynak koddan tam metin
//         olarak okuduğu için `bg-${renk}-100` gibi parçalı yazılmamalı.
// ikon  : İsteğe bağlı; rozette etiketin önünde gösterilir. Şimdilik yalnızca
//         Elektrik sistemi öne çıkarılıyor (şimşek).

export const SISTEMLER = [
  { deger: 'ENGINE', etiket: 'Motor', rozet: 'bg-red-100 text-red-800 ring-red-600/20' },
  { deger: 'POWER TRAIN', etiket: 'Aktarma organları', rozet: 'bg-orange-100 text-orange-800 ring-orange-600/20' },
  {
    deger: 'ELECTRICAL SYSTEM',
    etiket: 'Elektrik sistemi',
    rozet: 'bg-amber-100 text-amber-900 ring-amber-500/60',
    ikon: 'simsek',
  },
  { deger: 'STEERING', etiket: 'Direksiyon', rozet: 'bg-teal-100 text-teal-800 ring-teal-600/20' },
  { deger: 'AIR BAGS', etiket: 'Hava yastıkları', rozet: 'bg-pink-100 text-pink-800 ring-pink-600/20' },
  { deger: 'SERVICE BRAKES', etiket: 'Frenler', rozet: 'bg-violet-100 text-violet-800 ring-violet-600/20' },
  { deger: 'STRUCTURE', etiket: 'Gövde/yapı', rozet: 'bg-stone-200 text-stone-800 ring-stone-600/20' },
  { deger: 'FUEL/PROPULSION SYSTEM', etiket: 'Yakıt/tahrik', rozet: 'bg-emerald-100 text-emerald-800 ring-emerald-600/20' },
  { deger: 'VISIBILITY/WIPER', etiket: 'Görüş/silecek', rozet: 'bg-sky-100 text-sky-800 ring-sky-600/20' },
  { deger: 'EXTERIOR LIGHTING', etiket: 'Dış aydınlatma', rozet: 'bg-indigo-100 text-indigo-800 ring-indigo-600/20' },
]

// Hızlı arama için değer → sistem ve etiket → sistem eşlemeleri
const degerHaritasi = new Map(SISTEMLER.map((s) => [s.deger, s]))
const etiketHaritasi = new Map(SISTEMLER.map((s) => [s.etiket, s]))

/** NHTSA değerinden sistemi bulur: degereGoreBul('ENGINE') → { deger, etiket, rozet } */
export function degereGoreBul(deger) {
  return degerHaritasi.get(deger)
}

/**
 * Modelin döndürdüğü Türkçe etiketten sistemi bulur (2. aşama için).
 * etiketeGoreBul('Motor') → { deger: 'ENGINE', ... }. Bulamazsa undefined.
 * Eşleşme birebirdir; büyük/küçük harf ve boşluk farkı kabul edilmez,
 * böylece model ile uygulama arasındaki bir uyumsuzluk gizlenmez.
 */
export function etiketeGoreBul(etiket) {
  return etiketHaritasi.get(etiket)
}

/** Değer geçerli bir sistem mi? (form doğrulaması ve kayıt kontrolü için) */
export function gecerliSistemMi(deger) {
  return degerHaritasi.has(deger)
}

// Marka önerileri ve elektrikli araç kuralları.
// Kurallar Ödev 2'deki elektrikli_mi() fonksiyonunun birebir JavaScript karşılığıdır.

// "Yaygın markalar" öneri listesi.
// GEÇİCİ: Ödev 2 verisinden hesaplanmadı; gerçek marka sıklıkları sonra
// eklenecek. O zamana kadar arayüzde "en sık" ifadesi kullanılmıyor.
export const YAYGIN_MARKALAR = [
  'BMW',
  'BUICK',
  'CADILLAC',
  'CHEVROLET',
  'CHRYSLER',
  'DODGE',
  'FORD',
  'GMC',
  'HONDA',
  'HYUNDAI',
  'JEEP',
  'KIA',
  'MAZDA',
  'MERCEDES-BENZ',
  'NISSAN',
  'RAM',
  'SUBARU',
  'TESLA',
  'TOYOTA',
  'VOLKSWAGEN',
]

// Ödev 2: EV_MARKALAR — yalnızca elektrikli araç üreten markalar
export const EV_MARKALAR = ['TESLA', 'RIVIAN', 'POLESTAR', 'LUCID', 'FISKER']

// Ödev 2: EV_MODELLER — model adında geçerse elektrikli sayılır
export const EV_MODELLER = [
  'BOLT', 'LEAF', 'ARIYA', 'IONIQ 5', 'IONIQ 6', 'IONIQ ELECTRIC',
  'KONA ELECTRIC', 'EV6', 'EV9', 'NIRO EV', 'MACH-E', 'LIGHTNING', 'E-TRANSIT',
  'ID.4', 'ID4', 'I-PACE', 'TAYCAN', 'E-TRON', 'IX', 'I4', 'I7', 'LYRIQ',
  'HUMMER EV', 'BLAZER EV', 'EQUINOX EV', 'SILVERADO EV', 'RECHARGE', 'C40',
  'BZ4X', 'SOLTERRA', 'EQS', 'EQE', 'EQB', 'PROLOGUE', 'ZDX', 'MX-30',
]

/** Formdaki temizlemeyle aynı: boşlukları kırp, büyük harfe çevir. */
function normallestir(deger) {
  return String(deger ?? '').trim().toUpperCase()
}

/**
 * Model adı EV modellerinden birini içeriyor mu? Eşleşen EV modelini döndürür,
 * yoksa null. Python karşılığı:
 *   kelime = model.replace("-", " - ").split()
 *   any((len(e) <= 3 and e in kelime) or (len(e) > 3 and e in model) for e in EV_MODELLER)
 *
 * 3 karakter ve daha kısalar (IX, EV6, C40…) tam kelime olmalı; yoksa ör.
 * "PHOENIX" içindeki "IX" yanlışlıkla eşleşirdi. Uzunlar metin içinde aranır.
 * Tire iki yanına boşluk konarak ayrı kelime yapılır: "EV6-GT" → EV6, -, GT.
 *
 * Model önceden normalleştirilmiş (büyük harf) olmalıdır.
 */
export function evModeliBul(model) {
  // Python'daki str.split() boş metinde [] döner; JS'te [''] dönmesin diye filtre
  const kelimeler = model.replaceAll('-', ' - ').split(/\s+/).filter(Boolean)
  return (
    EV_MODELLER.find((e) => (e.length <= 3 ? kelimeler.includes(e) : model.includes(e))) ?? null
  )
}

/**
 * Bir aracın neden elektrikli sayıldığını döndürür; elektrikli değilse null.
 *   { tur: 'marka', deger: 'TESLA' }  ya da  { tur: 'model', deger: 'MACH-E' }
 */
export function elektrikliNedeni(marka, model) {
  const m = normallestir(marka)
  if (EV_MARKALAR.includes(m)) return { tur: 'marka', deger: m }
  const evModeli = evModeliBul(normallestir(model))
  return evModeli ? { tur: 'model', deger: evModeli } : null
}

/** Ödev 2'deki elektrikli_mi(): marka EV markasıysa ya da model adı EV modeli içeriyorsa true. */
export function elektrikliMi(marka, model) {
  return elektrikliNedeni(marka, model) !== null
}

// Marka önerileri ve elektrikli araç markası kontrolü.
// Fikir: Ödev 2'deki elektrikli_mi() mantığı.
//
// GEÇİCİ LİSTE: Aşağıdaki 20 marka, NHTSA şikayetlerinde genel olarak sık
// görülen markalardan seçildi; Ödev 2 veri setinden HESAPLANMADI.
// Ödev 2'deki gerçek value_counts() sonucuyla değiştirilecek.
// Yazım NHTSA gibi büyük harf; formdaki temizleme de büyük harfe çevirir.

export const SIK_MARKALAR = [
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

// Yalnızca elektrikli araç üreten markalar. Hem benzinli hem elektrikli
// üreten markalar (ör. FORD: Mustang Mach-E) burada yok; onlar için
// markaya bakmak yetmez, model adına da bakmak gerekir.
export const ELEKTRIKLI_MARKALAR = ['TESLA', 'RIVIAN', 'LUCID', 'POLESTAR', 'FISKER']

const elektrikliKume = new Set(ELEKTRIKLI_MARKALAR)

/** Marka yalnızca elektrikli araç üreten bir marka mı? ("tesla " → true) */
export function elektrikliMarkaMi(marka) {
  return elektrikliKume.has(String(marka ?? '').trim().toUpperCase())
}

// Metnin dilini belirleme ve modelin hangi metni kullanacağı. React'ten bağımsız.

import { METIN_EN_AZ, turkceKarakterVarMi } from './dogrulama.js'

/**
 * Language Detector'ın sonucuna bu uzunluktan itibaren güvenilir.
 * Belgeler çok kısa metinlerde doğruluğun düşük olduğunu söylüyor; formdaki
 * en az metin uzunluğu kullanıldı.
 */
export const TESPIT_EN_AZ = METIN_EN_AZ

/**
 * Bunun altındaki güvende tespit sonucu yok sayılır, karakter kuralına dönülür.
 * Belgelerin "güven düşükse 'bilinmiyor' deyin" önerisine dayanır; Türkçe
 * şikayetlerle kalibre edilmiş bir değer değildir.
 */
export const TESPIT_GUVEN_ESIGI = 0.5

/**
 * Language Detector sonucunu ({ dil, guven }) uygulamanın iki diline çevirir.
 * Uygulama için tek soru "metin Türkçe mi?": Türkçe değilse modelin dili
 * olan İngilizce sayılır. Güven düşükse ya da sonuç yoksa null.
 */
export function tespittenDil(sonuc) {
  if (!sonuc || !(sonuc.guven >= TESPIT_GUVEN_ESIGI)) return null
  return sonuc.dil === 'tr' ? 'tr' : 'en'
}

/**
 * Otomatik dil: metin yeterince uzunsa ve tespit sonucu varsa o; yoksa
 * Türkçe karakter kuralı. (Karakter kuralı "fren pedali bosa dustu" gibi
 * Türkçe karaktersiz yazılmış metni yakalayamaz; bu yüzden dedektör öncelikli.)
 */
export function otomatikDil(metin, tespitDili) {
  if (tespitDili && metin.trim().length >= TESPIT_EN_AZ) return tespitDili
  return turkceKarakterVarMi(metin) ? 'tr' : 'en'
}

/**
 * Modelin kullanacağı metin: metin Türkçeyse ve İngilizce karşılığı varsa o,
 * yoksa orijinal metin. Eski kayıtlarda dil/metinIngilizce yoktur; İngilizce sayılır.
 */
export function modelMetni({ dil, metin, metinIngilizce }) {
  if (dil === 'tr' && metinIngilizce && metinIngilizce.trim() !== '') return metinIngilizce
  return metin
}

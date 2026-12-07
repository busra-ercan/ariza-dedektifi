// LocalStorage okuma/yazma yardımcıları.
// Anahtar sürümlüdür: veri yapısı değişirse v2'ye geçip eski veriyi taşıyabiliriz.

const ANAHTAR = 'ariza-dedektifi:sikayetler:v1'
const YEDEK_ANAHTAR = `${ANAHTAR}:bozuk-yedek`

/**
 * Kayıtlı şikayetleri okur. Hiç kayıt yoksa ya da veri okunamıyorsa [] döner;
 * uygulama hiçbir durumda bu yüzden çökmez.
 */
export function sikayetleriOku() {
  let ham
  try {
    ham = localStorage.getItem(ANAHTAR)
  } catch {
    // Tarayıcı LocalStorage erişimini engellemiş olabilir (gizlilik ayarları).
    return []
  }
  if (ham === null) return []

  try {
    const veri = JSON.parse(ham)
    if (!Array.isArray(veri)) throw new Error('Kayıtlar dizi değil')
    // Nesne olmayan ya da kimliği olmayan bozuk öğeleri ele
    return veri.filter((k) => k && typeof k === 'object' && typeof k.id === 'string')
  } catch (hata) {
    // Bozuk veriyi silmeden önce yedekle; yoksa ilk yazmada kaybolur.
    console.error('Şikayet verisi okunamadı, yedeklendi:', hata)
    try {
      localStorage.setItem(YEDEK_ANAHTAR, ham)
    } catch {
      // Yedek de yazılamazsa yapacak bir şey yok
    }
    return []
  }
}

/**
 * Şikayet listesini kaydeder. Başarılıysa true, değilse false döner
 * (ör. depolama kotası dolduysa); arayüz bunu kullanıcıya gösterebilir.
 */
export function sikayetleriYaz(sikayetler) {
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify(sikayetler))
    return true
  } catch (hata) {
    console.error('Şikayetler kaydedilemedi:', hata)
    return false
  }
}

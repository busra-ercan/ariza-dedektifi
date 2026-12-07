// Tablo filtreleme ve arama yardımcıları. React'ten bağımsız, test edilebilir.

/**
 * Arama kutusundaki metni kelimelere ayırır: "  Engine STALL " → ['engine', 'stall'].
 * Metinler İngilizce olduğu için Türkçe küçük harf kuralı (I → ı) kullanılmaz.
 */
export function aramaKelimeleri(sorgu) {
  return sorgu.toLowerCase().split(/\s+/).filter(Boolean)
}

/**
 * Kayıtları süzer.
 *  sistem    : '' ise tüm sistemler, yoksa yalnızca o sistem
 *  kelimeler : metinde HEPSİ geçmeli (sıra ve bitişiklik önemsiz);
 *              "engine stall" → "the engine suddenly stalled" ile eşleşir.
 *              Türkçe kayıtlarda İngilizce çeviride de aranır.
 */
export function sikayetleriSuz(sikayetler, { sistem = '', kelimeler = [] }) {
  return sikayetler.filter((k) => {
    if (sistem && k.sistem !== sistem) return false
    if (kelimeler.length === 0) return true
    const metin = `${k.metin}\n${k.metinIngilizce ?? ''}`.toLowerCase()
    return kelimeler.every((kelime) => metin.includes(kelime))
  })
}

/** Her sistemde kaç kayıt var: { ENGINE: 3, ... } (filtre listesinde gösterilir) */
export function sistemSayilari(sikayetler) {
  const sayilar = {}
  for (const k of sikayetler) sayilar[k.sistem] = (sayilar[k.sistem] ?? 0) + 1
  return sayilar
}

/**
 * Metindeki eşleşmelerin [başlangıç, bitiş) aralıkları; çakışanlar birleştirilir.
 * Örn. "brake" ve "brakes" aynı yerde eşleşirse tek bir aralık olur.
 */
export function eslesmeAraliklari(metin, kelimeler) {
  const kucuk = metin.toLowerCase()
  // Bazı karakterlerde küçük harf uzunluğu değişir (ör. "İ" → "i̇"); o zaman
  // konumlar kayar. Böyle bir durumda vurgulamamak yanlış vurgulamaktan iyidir.
  if (kucuk.length !== metin.length || kelimeler.length === 0) return []

  const araliklar = []
  for (const kelime of kelimeler) {
    let konum = kucuk.indexOf(kelime)
    while (konum !== -1) {
      araliklar.push([konum, konum + kelime.length])
      konum = kucuk.indexOf(kelime, konum + 1)
    }
  }
  araliklar.sort((a, b) => a[0] - b[0])

  const birlesik = []
  for (const [bas, son] of araliklar) {
    const onceki = birlesik.at(-1)
    if (onceki && bas <= onceki[1]) onceki[1] = Math.max(onceki[1], son)
    else birlesik.push([bas, son])
  }
  return birlesik
}

/**
 * Metni vurgulu/vurgusuz parçalara böler (ilk `uzunluk` karakter içinde).
 * [{ metin: 'The ', vurgu: false }, { metin: 'engine', vurgu: true }, ...]
 */
export function vurguParcalari(metin, araliklar, uzunluk = metin.length) {
  const parcalar = []
  let imlec = 0
  for (const [bas, son] of araliklar) {
    if (bas >= uzunluk) break
    if (bas > imlec) parcalar.push({ metin: metin.slice(imlec, bas), vurgu: false })
    parcalar.push({ metin: metin.slice(bas, Math.min(son, uzunluk)), vurgu: true })
    imlec = Math.min(son, uzunluk)
  }
  if (imlec < uzunluk) parcalar.push({ metin: metin.slice(imlec, uzunluk), vurgu: false })
  return parcalar
}

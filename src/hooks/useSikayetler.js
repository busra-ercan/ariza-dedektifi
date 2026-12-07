import { useCallback, useRef, useState } from 'react'
import { gecerliSistemMi } from '../data/sistemler.js'
import { sikayetleriOku, sikayetleriYaz } from '../utils/storage.js'

// ---------------------------------------------------------------------------
// Saf yardımcılar: React'ten bağımsız, tek başına test edilebilir.
// ---------------------------------------------------------------------------

/**
 * Formdan gelen alanları kayıt biçimine getirir.
 * Ekleme ve güncelleme aynı fonksiyondan geçtiği için iki yol tutarlı kalır.
 */
export function alanlariTemizle(alanlar) {
  const yil = alanlar.modelYili
  // Dil: yalnızca 'tr' ya da 'en'; belirtilmemişse İngilizce (eski kayıtlar gibi)
  const dil = alanlar.dil === 'tr' ? 'tr' : 'en'
  const ingilizce = String(alanlar.metinIngilizce ?? '').trim()
  return {
    metin: String(alanlar.metin ?? '').trim(),
    dil,
    // Türkçe metnin İngilizcesi; İngilizce metinde ya da çeviri yoksa null
    metinIngilizce: dil === 'tr' && ingilizce !== '' ? ingilizce : null,
    // NHTSA verisi gibi büyük harf: "Ford" ile "FORD" ayrı marka sayılmasın.
    // toLocaleUpperCase('tr') KULLANILMADI: "Kia" → "KİA" olurdu.
    marka: String(alanlar.marka ?? '').trim().toUpperCase(),
    model: String(alanlar.model ?? '').trim().toUpperCase(),
    modelYili: yil === '' || yil === null || yil === undefined ? null : Number(yil),
    // Yalnızca gerçek true kabul edilir; Boolean('hayır') da true olurdu.
    elektrikli: alanlar.elektrikli === true,
    sistem: alanlar.sistem,
    // Kayıt anında modelin önerdiği sistem (NHTSA değeri). Model yoksa,
    // tahmin yapılamadıysa ya da geçersiz bir değer geldiyse null.
    tahminSistem: gecerliSistemMi(alanlar.tahminSistem) ? alanlar.tahminSistem : null,
  }
}

/** Yeni bir kayıt oluşturur. kaynak: 'kullanici' (formdan) ya da 'ornek'. */
export function yeniKayitOlustur(alanlar, kaynak = 'kullanici') {
  const simdi = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    ...alanlariTemizle(alanlar),
    kaynak,
    olusturmaTarihi: simdi,
    guncellemeTarihi: simdi,
  }
}

/**
 * Var olan kaydı yeni alanlarla günceller.
 * id, kaynak ve olusturmaTarihi korunur; yalnızca guncellemeTarihi yenilenir.
 */
export function kaydiGuncelle(kayit, alanlar) {
  return {
    ...kayit,
    ...alanlariTemizle(alanlar),
    guncellemeTarihi: new Date().toISOString(),
  }
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * Şikayet listesinin tek kaynağı. Her değişiklikten sonra LocalStorage'a yazılır.
 *
 * Döndürdükleri:
 *  sikayetler     : kayıt dizisi (en yeni en üstte)
 *  ekle(alanlar)  : yeni kayıt ekler, oluşan kaydı döndürür
 *  guncelle(id, alanlar)
 *  sil(id)
 *  topluEkle(alanlarListesi, kaynak) : ör. örnek verileri yüklemek için
 *  kaynagaGoreSil(kaynak) : ör. örnek verileri kaldırmak için
 *  kayitHatasi    : son yazma başarısız olduysa true (ör. depolama dolu)
 */
export function useSikayetler() {
  // Tembel başlangıç: LocalStorage yalnızca ilk render'da bir kez okunur.
  const [sikayetler, setSikayetler] = useState(() => sikayetleriOku())
  const [kayitHatasi, setKayitHatasi] = useState(false)

  // Listenin en güncel hâli. Aynı olay içinde art arda iki işlem yapılırsa
  // (ör. sil + ekle) ikincisi birincinin sonucunu görsün diye ref'te de tutulur.
  const guncelListe = useRef(sikayetler)

  // Tüm değişiklikler buradan geçer: yeni listeyi hesapla, state'e koy, kaydet.
  // Kaydetme useEffect yerine burada yapılır; böylece yalnızca veri gerçekten
  // değiştiğinde yazılır ve ek bir render tetiklenmez.
  const degistir = useCallback((donustur) => {
    const yeni = donustur(guncelListe.current)
    guncelListe.current = yeni
    setSikayetler(yeni)
    setKayitHatasi(!sikayetleriYaz(yeni))
  }, [])

  // useCallback: fonksiyonlar her render'da yeniden oluşmasın;
  // alt bileşenlere prop olarak verildiğinde gereksiz render'ı önler.
  const ekle = useCallback(
    (alanlar) => {
      const kayit = yeniKayitOlustur(alanlar)
      degistir((liste) => [kayit, ...liste])
      return kayit
    },
    [degistir],
  )

  const guncelle = useCallback(
    (id, alanlar) => {
      degistir((liste) => liste.map((k) => (k.id === id ? kaydiGuncelle(k, alanlar) : k)))
    },
    [degistir],
  )

  const sil = useCallback(
    (id) => {
      degistir((liste) => liste.filter((k) => k.id !== id))
    },
    [degistir],
  )

  const topluEkle = useCallback(
    (alanlarListesi, kaynak = 'kullanici') => {
      const yeniler = alanlarListesi.map((a) => yeniKayitOlustur(a, kaynak))
      degistir((liste) => [...yeniler, ...liste])
    },
    [degistir],
  )

  const kaynagaGoreSil = useCallback(
    (kaynak) => {
      degistir((liste) => liste.filter((k) => k.kaynak !== kaynak))
    },
    [degistir],
  )

  return { sikayetler, ekle, guncelle, sil, topluEkle, kaynagaGoreSil, kayitHatasi }
}

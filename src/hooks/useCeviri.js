import { useCallback, useEffect, useState } from 'react'
import { ceviriDestegi, cevirmenGetir } from '../utils/ceviri.js'

/**
 * Türkçe → İngilizce çeviri durumu.
 * Döndürdükleri:
 *  destek   : 'kontrol' (henüz bilinmiyor) | 'var' | 'yok'
 *  asama    : 'bos' | 'indiriliyor' | 'ceviriyor' | 'hata'
 *  ilerleme : dil paketi inerken 0–1, yoksa null
 *  hata     : hata mesajı ya da null
 *  cevir(metin): çeviriyi döndürür; başarısızsa null (hata state'e yazılır)
 */
export function useCeviri() {
  const [destek, setDestek] = useState('kontrol')
  const [islem, setIslem] = useState({ asama: 'bos', ilerleme: null, hata: null })

  useEffect(() => {
    let gecersiz = false
    ceviriDestegi().then((d) => {
      if (!gecersiz) setDestek(d)
    })
    return () => {
      gecersiz = true
    }
  }, [])

  const cevir = useCallback(async (metin) => {
    setIslem({ asama: 'ceviriyor', ilerleme: null, hata: null })
    try {
      // cevirmenGetir önünde await yok: tıklamanın kullanıcı etkileşimi geçerli kalsın
      const cevirmen = await cevirmenGetir((oran) =>
        setIslem({ asama: oran < 1 ? 'indiriliyor' : 'ceviriyor', ilerleme: oran, hata: null }),
      )
      setIslem({ asama: 'ceviriyor', ilerleme: null, hata: null })
      const sonuc = await cevirmen.translate(metin)
      setIslem({ asama: 'bos', ilerleme: null, hata: null })
      return sonuc
    } catch (hata) {
      console.error('Çeviri yapılamadı:', hata)
      const mesaj =
        hata?.name === 'NotAllowedError'
          ? 'Tarayıcı dil paketini indirmeye izin vermedi. Butona yeniden basın.'
          : 'Çeviri yapılamadı. Yeniden deneyin ya da metni İngilizce yazın.'
      setIslem({ asama: 'hata', ilerleme: null, hata: mesaj })
      return null
    }
  }, [])

  return { destek, ...islem, cevir }
}

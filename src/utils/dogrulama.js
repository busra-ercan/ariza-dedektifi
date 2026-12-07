// Şikayet formunun doğrulama kuralları.
// React'ten bağımsızdır; ekleme ve düzenleme aynı kuralları kullanır.

import { gecerliSistemMi } from '../data/sistemler.js'

export const METIN_EN_AZ = 20
export const EN_ESKI_YIL = 1949 // NHTSA kayıtlarındaki en eski model yılı

/** Kabul edilen en yeni model yılı: üreticiler bir sonraki yılın modelini erken satar. */
export function enYeniYil() {
  return new Date().getFullYear() + 1
}

const TURKCE_KARAKTER = /[çğıöşüÇĞİÖŞÜ]/

/**
 * Metinde Türkçe karakter var mı? Model İngilizce metinle eğitildiği için
 * formda uyarı göstermek amacıyla kullanılır. Kaydı engellemez; dil tespiti
 * değildir (Türkçe karakter içermeyen Türkçe metni yakalamaz).
 */
export function turkceKarakterVarMi(metin) {
  return TURKCE_KARAKTER.test(metin)
}

/**
 * Form alanlarını doğrular. Hata yoksa boş nesne döner, varsa
 * { alanAdi: 'mesaj' }. Hatalar formdaki alan sırasıyla eklenir;
 * böylece ilk hatalı alana odaklanmak kolaylaşır.
 */
export function formuDogrula(alanlar) {
  const hatalar = {}

  const metin = alanlar.metin.trim()
  if (metin === '') {
    hatalar.metin = 'Şikayet metni zorunludur.'
  } else if (metin.length < METIN_EN_AZ) {
    hatalar.metin = `Şikayet metni en az ${METIN_EN_AZ} karakter olmalı (şu an ${metin.length}).`
  }

  const yil = String(alanlar.modelYili).trim()
  if (yil !== '') {
    // Yalnızca 4 haneli rakam: Number('2e3') gibi garip girişler de elenir.
    const sayi = Number(yil)
    if (!/^\d{4}$/.test(yil) || sayi < EN_ESKI_YIL || sayi > enYeniYil()) {
      hatalar.modelYili = `Model yılı ${EN_ESKI_YIL}–${enYeniYil()} arasında olmalı.`
    }
  }

  if (!gecerliSistemMi(alanlar.sistem)) {
    hatalar.sistem = 'Lütfen bir sistem seçin.'
  }

  return hatalar
}

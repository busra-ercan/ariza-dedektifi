// TahminPaneli: en olası 3 sistem, göreli çubuklar, destekleyen kelimeler, "(seçili)".
import { denetci, etkilesimler, ortamKur } from './ortam.mjs'

const o = await ortamKur()
const { bekle, yaz, sec } = etkilesimler(o.act)
const { default: Form } = await o.yukle('/src/components/SikayetFormu.jsx')
const { sistemiTahminEt } = await o.yukle('/src/utils/tahmin.js')
const t = denetci('Tahmin paneli')

const panel = () => o.kap.querySelector('section[aria-label="Model tahmini"]')
const satirlar = () => [...panel().querySelectorAll('ol > li')]
const METIN = 'Headlights flicker on and off intermittently when driving over bumps at night.'

try {
  await o.render(
    o.React.createElement(Form, {
      onKaydet() {},
      onVazgec() {},
      modelDurumu: { asama: 'hazir', model: o.model, hata: null, tekrarDene() {} },
    }),
  )
  t.kontrol('metin yokken panel yok', panel() === null)

  await yaz(o.kap.querySelector('textarea'), METIN)
  await bekle(450)
  t.kontrol('panel çıktı, 3 satır', panel() !== null && satirlar().length === 3)

  const beklenen = sistemiTahminEt(o.model, METIN)
  const ilk = satirlar()[0].textContent
  t.kontrol('sıralama ve ham skor modelle aynı', ilk.includes('1. Dış aydınlatma') && ilk.includes('+1,88'), ilk)

  const genislikler = satirlar().map((li) => li.querySelector('span[aria-hidden] > span').style.width)
  t.kontrol(
    'çubuk genişlikleri göreli skorla aynı (ilki %100)',
    genislikler[0] === '100%' &&
      genislikler.every((w, i) => Math.abs(parseFloat(w) - Math.max(beklenen.ilk3[i].goreli * 100, 2)) < 0.01),
    genislikler.map((w) => `${parseFloat(w).toFixed(0)}%`).join(', '),
  )

  const kelimeler = [...panel().querySelectorAll('ul > li')].map((li) => li.textContent)
  t.kontrol(
    'destekleyen kelimeler etiket olarak gösteriliyor',
    kelimeler.join(',') === beklenen.destekleyen.map((k) => k.terim).join(','),
    kelimeler.slice(0, 3).join(', '),
  )

  t.kontrol('"(seçili)" ilk satırda', satirlar()[0].textContent.includes('(seçili)'))
  await sec(o.kap.querySelector('select'), beklenen.ilk3[1].deger)
  t.kontrol(
    '2. sistem seçilince "(seçili)" oraya geçiyor, sıralama değişmiyor',
    satirlar()[1].textContent.includes('(seçili)') &&
      !satirlar()[0].textContent.includes('(seçili)') &&
      satirlar()[0].textContent.includes('Dış aydınlatma'),
  )

  await yaz(o.kap.querySelector('textarea'), 'short')
  await bekle(450)
  t.kontrol('metin kısalınca panel kayboluyor', panel() === null)
} finally {
  await o.kapat()
  t.bitir()
}

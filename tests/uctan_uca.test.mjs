// Tüm uygulama: model yüklenir → yaz → (değiştir) → kaydet → tabloda işaret → düzenle.
import { MODEL_DOSYALARI, butonlar, denetci, etkilesimler, ortamKur } from './ortam.mjs'

const o = await ortamKur()
// Model dosyalarını sunan sahte fetch (useModel gerçek indirme kodunu çalıştırır)
globalThis.fetch = async (adres) =>
  MODEL_DOSYALARI[adres] ? new Response(MODEL_DOSYALARI[adres]) : new Response('yok', { status: 404 })

const { bekle, yaz, sec, tikla, gonder } = etkilesimler(o.act)
const { default: App } = await o.yukle('/src/App.jsx')
const t = denetci('Uçtan uca: kayıt, işaret, düzenleme')

const form = () => o.kap.querySelector('form')
const satirlar = () => [...o.kap.querySelectorAll('tbody tr')]
const satir = (parca) => satirlar().find((r) => r.textContent.includes(parca))
// Örnek verilerle karışmasın diye örneklerde geçmeyen metinler (satırlar metinden bulunur)
const FREN = 'The brake pedal sank to the floor while braking on the highway and the car kept rolling.'
const FAR = 'Both low beam headlights failed at the same time while driving at night.'

try {
  await o.render(o.React.createElement(App))
  await bekle(300)
  t.kontrol('model yüklendi', o.kap.textContent.includes('Model hazır'))

  await yaz(form().querySelector('textarea'), FREN)
  await bekle(450)
  await sec(form().querySelector('select'), 'ENGINE')
  await gonder(form())
  await yaz(form().querySelector('textarea'), FAR)
  await bekle(450)
  await gonder(form())

  t.kontrol(
    'öneri değiştirilen kayıtta "model: Frenler"',
    satir('sank to the floor').textContent.includes('model: Frenler') && satir('sank to the floor').textContent.includes('Motor'),
  )
  t.kontrol('öneri kabul edilen kayıtta işaret yok', !satir('low beam').textContent.includes('model:'))

  const kayitli = JSON.parse(localStorage.getItem('ariza-dedektifi:sikayetler:v1'))
  const ozet = kayitli.map((k) => `${k.sistem}/${k.tahminSistem}`).join(' ')
  t.kontrol(
    'LocalStorage\'da tahminSistem kayıtlı',
    ozet === 'EXTERIOR LIGHTING/EXTERIOR LIGHTING ENGINE/SERVICE BRAKES',
    ozet,
  )

  await tikla(butonlar(o.kap, 'Örnek veri yükle')[0])
  t.kontrol(
    'örnek kayıtlarda işaret yok',
    satirlar().filter((r) => r.textContent.includes('örnek')).every((r) => !r.textContent.includes('model:')),
  )

  await tikla(butonlar(satir('sank to the floor'), 'Düzenle')[0])
  t.kontrol('düzenlemede modelin önerisi görünüyor', form().textContent.includes('Modelin önerisi: Frenler'))
  await tikla(butonlar(form(), 'Uygula')[0])
  await gonder(form())
  t.kontrol(
    '"Uygula" + Güncelle sonrası işaret kalkıyor',
    !satir('sank to the floor').textContent.includes('model:') && satir('sank to the floor').textContent.includes('Frenler'),
  )

  await tikla(butonlar(satir('sank to the floor'), 'Düzenle')[0])
  await sec(form().querySelector('select'), 'STEERING')
  await gonder(form())
  t.kontrol(
    'başka sistem seçilince işaret geri geliyor',
    satir('sank to the floor').textContent.includes('model: Frenler') && satir('sank to the floor').textContent.includes('Direksiyon'),
  )
} finally {
  await o.kapat()
  t.bitir()
}

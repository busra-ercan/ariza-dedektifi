// SikayetFormu: model tahmini, gecikme, kullanıcı seçimi, kaydetme, düzenleme.
import { butonlar, denetci, etkilesimler, ortamKur } from './ortam.mjs'

const o = await ortamKur()
const { bekle, yaz, sec, tikla, gonder } = etkilesimler(o.act)
const { default: Form } = await o.yukle('/src/components/SikayetFormu.jsx')
const t = denetci('Form: model tahmini')

let sonKayit = null
async function kur(props) {
  sonKayit = null
  await o.render(
    o.React.createElement(Form, { onKaydet: (k) => (sonKayit = k), onVazgec() {}, ...props }),
  )
}
const form = () => o.kap.querySelector('form')
const metinAlani = () => o.kap.querySelector('textarea')
const sistemAlani = () => o.kap.querySelector('select')
const ipucu = () => o.kap.querySelector('[aria-live="polite"]').textContent
const kayitOzeti = () => sonKayit && `${sonKayit.sistem}/${sonKayit.tahminSistem}`

const hazir = { asama: 'hazir', model: o.model, hata: null, tekrarDene() {} }
const hata = { asama: 'hata', model: null, hata: 'test', tekrarDene() {} }
const FREN = 'The brake pedal went to the floor at a red light and the car did not stop.'
const HAVA = 'The passenger airbag did not deploy in a frontal crash and the airbag light stays on.'

try {
  await kur({ modelDurumu: hazir })
  await yaz(metinAlani(), 'brake noise')
  await bekle(450)
  t.kontrol('20 karakterden kısa metinde otomatik öneri yok', sistemAlani().value === '' && ipucu() === '')

  await yaz(metinAlani(), FREN)
  await bekle(100)
  t.kontrol('400 ms dolmadan sistem alanı değişmiyor', sistemAlani().value === '')
  await bekle(400)
  t.kontrol(
    'gecikmeden sonra model sistemi dolduruyor',
    sistemAlani().value === 'SERVICE BRAKES' && ipucu().includes('Model önerdi'),
    sistemAlani().value,
  )

  await sec(sistemAlani(), 'ENGINE')
  t.kontrol(
    'kullanıcı seçince "Modelin önerisi: … · Uygula" çıkıyor',
    sistemAlani().value === 'ENGINE' && ipucu().includes('Modelin önerisi: Frenler'),
  )
  await yaz(metinAlani(), HAVA)
  await bekle(450)
  t.kontrol(
    'metin değişince model kullanıcının seçimine dokunmuyor',
    sistemAlani().value === 'ENGINE' && ipucu().includes('Hava yastıkları'),
  )
  await tikla(butonlar(form(), 'Uygula')[0])
  t.kontrol('"Uygula" modelin önerisine dönüyor', sistemAlani().value === 'AIR BAGS')
  await yaz(metinAlani(), '')
  await bekle(450)
  t.kontrol(
    'metin silinince öneri ve alan temizleniyor (eski seçim geri gelmiyor)',
    sistemAlani().value === '' && ipucu() === '',
  )

  await kur({ modelDurumu: hazir })
  await yaz(metinAlani(), FREN)
  await gonder(form())
  t.kontrol(
    'yazıp beklemeden kaydet: kayda son metnin tahmini giriyor',
    kayitOzeti() === 'SERVICE BRAKES/SERVICE BRAKES',
    kayitOzeti(),
  )
  await bekle(450)
  t.kontrol('kayıttan sonra form boşalıyor', metinAlani().value === '' && sistemAlani().value === '')

  await yaz(metinAlani(), HAVA)
  await bekle(450)
  await sec(sistemAlani(), 'STRUCTURE')
  await gonder(form())
  t.kontrol(
    'kullanıcı değiştirdi: sistem kullanıcının, tahminSistem modelin',
    kayitOzeti() === 'STRUCTURE/AIR BAGS',
    kayitOzeti(),
  )

  await yaz(metinAlani(), 'brake noise')
  await tikla(butonlar(form(), 'Sistemi tahmin et')[0])
  t.kontrol('"Sistemi tahmin et" kısa metinde de hemen tahmin ediyor', sistemAlani().value === 'SERVICE BRAKES')

  const kayit = {
    id: 'x', metin: FREN, marka: '', model: '', modelYili: null, elektrikli: false,
    sistem: 'ENGINE', tahminSistem: 'SERVICE BRAKES', kaynak: 'kullanici',
  }
  await kur({ modelDurumu: hazir, duzenlenen: kayit })
  t.kontrol(
    'düzenleme: kullanıcının seçimi korunuyor, öneri hemen görünüyor',
    sistemAlani().value === 'ENGINE' && ipucu().includes('Modelin önerisi: Frenler'),
  )
  await gonder(form())
  t.kontrol('değiştirmeden güncelle: sistem ve tahmin aynı kalıyor', kayitOzeti() === 'ENGINE/SERVICE BRAKES')

  await kur({ modelDurumu: hata, duzenlenen: { ...kayit, sistem: 'SERVICE BRAKES' } })
  t.kontrol('model yok + düzenleme: kayıttaki sistem kaybolmuyor', sistemAlani().value === 'SERVICE BRAKES')
  await gonder(form())
  t.kontrol('model yok, metin aynı: tahminSistem korunuyor', sonKayit?.tahminSistem === 'SERVICE BRAKES')

  await kur({ modelDurumu: hata })
  await yaz(metinAlani(), FREN)
  await bekle(450)
  t.kontrol(
    'model yok: buton pasif, alan boş',
    butonlar(form(), 'Sistemi tahmin et')[0].disabled && sistemAlani().value === '',
  )
  await sec(sistemAlani(), 'ENGINE')
  await gonder(form())
  t.kontrol('model yok: elle seçimle kayıt, tahminSistem null', kayitOzeti() === 'ENGINE/null')

  await kur({ modelDurumu: hazir })
  await yaz(metinAlani(), 'Fren pedalı boşa düştü ve araç durmadı, çok tehlikeli.')
  await bekle(450)
  t.kontrol('Türkçe metin: "öneri güvenilir değil" uyarısı', ipucu().includes('güvenilir değil'))
} finally {
  await o.kapat()
  t.bitir()
}

import { useId, useRef, useState } from 'react'
import { YAYGIN_MARKALAR, elektrikliNedeni } from '../data/markalar.js'
import { SISTEMLER } from '../data/sistemler.js'
import ModelDurumu from './ModelDurumu.jsx'
import {
  EN_ESKI_YIL,
  METIN_EN_AZ,
  enYeniYil,
  formuDogrula,
  turkceKarakterVarMi,
} from '../utils/dogrulama.js'

const BOS_FORM = {
  metin: '',
  marka: '',
  model: '',
  modelYili: '',
  elektrikli: false,
  sistem: '',
}

// Tekrarlanan Tailwind sınıfları
const ETIKET = 'block text-sm font-medium text-slate-700'
const GIRDI =
  'mt-1 block w-full rounded-md border bg-white px-3 py-2 text-sm shadow-sm ' +
  'focus:outline-none focus:ring-2 focus:ring-blue-500'
const HATA_YOK = 'border-slate-300'
const HATA_VAR = 'border-red-500'

/** Kayıttaki değerleri form alanlarına çevirir (yıl sayıdan metne, null → ''). */
function kayittanForma(kayit) {
  return {
    metin: kayit.metin ?? '',
    marka: kayit.marka ?? '',
    model: kayit.model ?? '',
    modelYili: kayit.modelYili == null ? '' : String(kayit.modelYili),
    elektrikli: kayit.elektrikli === true,
    sistem: kayit.sistem ?? '',
  }
}

/**
 * Formdaki elektrikli değerinin kaynağını tahmin eder. Değer kurala uyuyorsa
 * kural belirlemiş sayılır; uymuyorsa kullanıcı bilerek değiştirmiştir ve
 * düzenlemede marka/model değişse bile bu seçime dokunulmaz.
 */
function elektrikliKaynaginiBul(alanlar) {
  const kural = elektrikliNedeni(alanlar.marka, alanlar.model) !== null
  if (kural === alanlar.elektrikli) return kural ? 'otomatik' : 'varsayilan'
  return 'kullanici'
}

/**
 * Şikayet ekleme ve düzenleme formu.
 *  duzenlenen      : düzenlenecek kayıt; null ise yeni kayıt eklenir
 *  onKaydet(alanlar): form geçerliyse ham alanlarla çağrılır; temizleme ve
 *                     kayıt oluşturma/güncelleme useSikayetler'de yapılır
 *  onVazgec()      : düzenlemeden çıkış (Vazgeç butonu ya da Esc)
 *  baslangicMesaji : form açılırken gösterilecek mesaj (ör. "güncellendi")
 *  modelDurumu     : useModel() sonucu ({ asama, hata, tekrarDene }); yoksa gösterge çıkmaz
 *
 * Düzenlenecek kayıt değişince form, App'teki `key` sayesinde baştan kurulur;
 * başlangıç değerleri useState'e bir kez verilir, useEffect ile kopyalanmaz.
 */
export default function SikayetFormu({
  duzenlenen = null,
  onKaydet,
  onVazgec,
  baslangicMesaji = '',
  modelDurumu = null,
}) {
  const duzenleme = duzenlenen !== null
  const [alanlar, setAlanlar] = useState(() => (duzenleme ? kayittanForma(duzenlenen) : BOS_FORM))
  // Hatalar ilk "Kaydet" denemesinden sonra gösterilir; kullanıcı daha
  // yazmaya başlamadan formu kırmızıya boyamamak için.
  const [denendi, setDenendi] = useState(false)
  const [basariMesaji, setBasariMesaji] = useState(baslangicMesaji)
  // Elektrikli alanını kim belirledi?
  //  'varsayilan': kimse (Hayır)  'otomatik': marka/model kuralı  'kullanici': kullanıcı
  // Kullanıcı Evet/Hayır'ı kendisi seçtiyse kural artık bu alana dokunmaz.
  const [elektrikliKaynagi, setElektrikliKaynagi] = useState(() => elektrikliKaynaginiBul(alanlar))
  const metinRef = useRef(null)
  const kimlik = useId() // etiket–alan eşleşmesi için benzersiz önek

  // Hatalar state'te tutulmaz, her render'da alanlardan hesaplanır:
  // kullanıcı hatayı düzelttiği anda mesaj kendiliğinden kaybolur.
  const hatalar = denendi ? formuDogrula(alanlar) : {}
  const turkceUyarisi = turkceKarakterVarMi(alanlar.metin)
  const metinUzunlugu = alanlar.metin.trim().length
  const otomatikNeden =
    elektrikliKaynagi === 'otomatik' ? elektrikliNedeni(alanlar.marka, alanlar.model) : null

  function alanDegistir(ad, deger) {
    setAlanlar((onceki) => ({ ...onceki, [ad]: deger }))
    setBasariMesaji('')
  }

  // Marka ya da model değişince Ödev 2'deki elektrikli_mi() kuralı çalışır
  function aracAlaniDegistir(ad, deger) {
    const yeni = { ...alanlar, [ad]: deger }
    if (elektrikliKaynagi !== 'kullanici') {
      const elektrikli = elektrikliNedeni(yeni.marka, yeni.model) !== null
      yeni.elektrikli = elektrikli
      setElektrikliKaynagi(elektrikli ? 'otomatik' : 'varsayilan')
    }
    setAlanlar(yeni)
    setBasariMesaji('')
  }

  // Kullanıcı Evet/Hayır'ı kendisi seçerse karar artık onundur
  function elektrikliSec(deger) {
    alanDegistir('elektrikli', deger)
    setElektrikliKaynagi('kullanici')
  }

  function gonder(olay) {
    olay.preventDefault()
    const bulunanHatalar = formuDogrula(alanlar)
    const ilkHatali = Object.keys(bulunanHatalar)[0]
    if (ilkHatali) {
      setDenendi(true)
      // Erişilebilirlik: klavye/ekran okuyucu kullanıcısı ilk hataya taşınır
      document.getElementById(`${kimlik}-${ilkHatali}`)?.focus()
      return
    }
    onKaydet(alanlar)
    if (duzenleme) return // App düzenlemeyi kapatır; form boş hâliyle yeniden kurulur
    setAlanlar(BOS_FORM)
    setDenendi(false)
    setElektrikliKaynagi('varsayilan')
    setBasariMesaji('Şikayet kaydedildi.')
    metinRef.current?.focus() // art arda kayıt girmeyi hızlandırır
  }

  // Bir alanın hata durumuna göre ortak özellikleri
  function hataOzellikleri(ad) {
    return {
      id: `${kimlik}-${ad}`,
      'aria-invalid': hatalar[ad] ? true : undefined,
      'aria-describedby': hatalar[ad] ? `${kimlik}-${ad}-hata` : undefined,
    }
  }

  // Bileşen değil düz fonksiyon: render içinde tanımlanan bileşen her
  // render'da "yeni bileşen" sayılıp baştan oluşturulurdu.
  function hataMesaji(ad) {
    if (!hatalar[ad]) return null
    return (
      <p id={`${kimlik}-${ad}-hata`} className="mt-1 text-sm text-red-600">
        {hatalar[ad]}
      </p>
    )
  }

  // Düzenlemede Esc ile vazgeçilebilir
  function tusBasildi(olay) {
    if (duzenleme && olay.key === 'Escape') onVazgec()
  }

  return (
    <form
      onSubmit={gonder}
      onKeyDown={tusBasildi}
      noValidate // tarayıcının İngilizce baloncukları yerine kendi Türkçe mesajlarımız
      className={`space-y-4 rounded-lg border p-5 shadow-sm ${
        duzenleme ? 'border-blue-300 bg-blue-50/40 ring-1 ring-blue-200' : 'border-slate-200 bg-white'
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">{duzenleme ? 'Şikayeti düzenle' : 'Yeni şikayet'}</h2>
          {modelDurumu && (
            <ModelDurumu
              asama={modelDurumu.asama}
              hata={modelDurumu.hata}
              onTekrarDene={modelDurumu.tekrarDene}
            />
          )}
        </div>
        {duzenleme && (
          <p className="text-xs text-slate-500">
            Değişiklikleri kaydetmek için "Güncelle"ye basın; vazgeçmek için Esc.
            {duzenlenen.kaynak === 'ornek' && ' Bu bir örnek kayıt; düzenlense de örnek olarak kalır.'}
          </p>
        )}
      </div>

      {/* Şikayet metni */}
      <div>
        <label htmlFor={`${kimlik}-metin`} className={ETIKET}>
          Şikayet metni (İngilizce) <span className="text-red-600">*</span>
        </label>
        <textarea
          ref={metinRef}
          // Düzenleme başlayınca imleç doğrudan metne gelir (sayfa da forma kayar)
          autoFocus={duzenleme}
          {...hataOzellikleri('metin')}
          rows={4}
          lang="en"
          value={alanlar.metin}
          onChange={(e) => alanDegistir('metin', e.target.value)}
          placeholder="e.g. While driving at 40 mph the engine stalled and the check engine light came on."
          className={`${GIRDI} ${hatalar.metin ? HATA_VAR : HATA_YOK}`}
        />
        <div className="mt-1 flex justify-between gap-4 text-xs text-slate-500">
          <span>
            {turkceUyarisi && (
              <span className="text-amber-700">
                Metinde Türkçe karakter var. Model İngilizce metinlerle eğitildi.
              </span>
            )}
          </span>
          <span className={metinUzunlugu < METIN_EN_AZ ? '' : 'text-green-700'}>
            {metinUzunlugu} / en az {METIN_EN_AZ} karakter
          </span>
        </div>
        {hataMesaji('metin')}
      </div>

      {/* Marka, model, yıl */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${kimlik}-marka`} className={ETIKET}>
            Marka
          </label>
          <input
            {...hataOzellikleri('marka')}
            type="text"
            list={`${kimlik}-markalar`} // öneri listesi; listede olmayan marka da yazılabilir
            autoComplete="off"
            maxLength={50}
            value={alanlar.marka}
            onChange={(e) => aracAlaniDegistir('marka', e.target.value)}
            placeholder="Seçin ya da yazın"
            aria-describedby={`${kimlik}-marka-ipucu`}
            className={`${GIRDI} ${HATA_YOK}`}
          />
          <p id={`${kimlik}-marka-ipucu`} className="mt-1 text-xs text-slate-500">
            Yaygın markalar listesinden seçin ya da yazın.
          </p>
          <datalist id={`${kimlik}-markalar`}>
            {YAYGIN_MARKALAR.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor={`${kimlik}-model`} className={ETIKET}>
            Model
          </label>
          <input
            {...hataOzellikleri('model')}
            type="text"
            maxLength={50}
            value={alanlar.model}
            onChange={(e) => aracAlaniDegistir('model', e.target.value)}
            placeholder="F-150"
            className={`${GIRDI} ${HATA_YOK}`}
          />
        </div>
        <div>
          <label htmlFor={`${kimlik}-modelYili`} className={ETIKET}>
            Model yılı
          </label>
          <input
            {...hataOzellikleri('modelYili')}
            type="text"
            inputMode="numeric" // mobilde sayı klavyesi
            maxLength={4}
            value={alanlar.modelYili}
            onChange={(e) => alanDegistir('modelYili', e.target.value)}
            placeholder={`${EN_ESKI_YIL}–${enYeniYil()}`}
            className={`${GIRDI} ${hatalar.modelYili ? HATA_VAR : HATA_YOK}`}
          />
          {hataMesaji('modelYili')}
        </div>
      </div>

      {/* Elektrikli + sistem */}
      <div className="grid gap-4 sm:grid-cols-3">
        <fieldset>
          <legend className={ETIKET}>Elektrikli araç mı?</legend>
          <div className="mt-2 flex gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name={`${kimlik}-elektrikli`}
                checked={alanlar.elektrikli === true}
                onChange={() => elektrikliSec(true)}
              />
              Evet
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name={`${kimlik}-elektrikli`}
                checked={alanlar.elektrikli === false}
                onChange={() => elektrikliSec(false)}
              />
              Hayır
            </label>
          </div>
          {otomatikNeden && (
            <p className="mt-1 text-xs text-slate-500">
              {otomatikNeden.tur === 'marka'
                ? `${otomatikNeden.deger} yalnızca elektrikli araç ürettiği için otomatik seçildi.`
                : `Model adı ${otomatikNeden.deger} içerdiği için otomatik seçildi.`}
            </p>
          )}
        </fieldset>
        <div className="sm:col-span-2">
          <label htmlFor={`${kimlik}-sistem`} className={ETIKET}>
            Sistem <span className="text-red-600">*</span>
          </label>
          <select
            {...hataOzellikleri('sistem')}
            value={alanlar.sistem}
            onChange={(e) => alanDegistir('sistem', e.target.value)}
            className={`${GIRDI} ${hatalar.sistem ? HATA_VAR : HATA_YOK}`}
          >
            <option value="">Sistem seçin…</option>
            {SISTEMLER.map((s) => (
              <option key={s.deger} value={s.deger}>
                {s.etiket}
              </option>
            ))}
          </select>
          {hataMesaji('sistem')}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {duzenleme ? 'Güncelle' : 'Kaydet'}
        </button>
        {duzenleme && (
          <button
            type="button"
            onClick={onVazgec}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
          >
            Vazgeç
          </button>
        )}
        {/* role=status: ekran okuyucular mesajı sesli bildirir */}
        <p role="status" className="text-sm text-green-700">
          {basariMesaji}
        </p>
      </div>
    </form>
  )
}

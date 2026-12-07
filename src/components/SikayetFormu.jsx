import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { YAYGIN_MARKALAR, elektrikliNedeni } from '../data/markalar.js'
import { SISTEMLER, degereGoreBul } from '../data/sistemler.js'
import {
  baslangicSistemKaynagi,
  gecerliSistem,
  guvenliTahmin,
  otomatikTahminYapilirMi,
} from '../utils/tahmin.js'
import { useCeviri } from '../hooks/useCeviri.js'
import { dilTespitEt } from '../utils/ceviri.js'
import { TESPIT_EN_AZ, modelMetni, otomatikDil, tespittenDil } from '../utils/dil.js'
import { EN_ESKI_YIL, METIN_EN_AZ, enYeniYil, formuDogrula } from '../utils/dogrulama.js'
import DilVeCeviri from './DilVeCeviri.jsx'
import ModelDurumu from './ModelDurumu.jsx'
import TahminPaneli from './TahminPaneli.jsx'

const BOS_FORM = {
  metin: '',
  metinIngilizce: '', // Türkçe metnin İngilizcesi (çeviri kutusu)
  marka: '',
  model: '',
  modelYili: '',
  elektrikli: false,
  sistem: '',
}

// Tekrarlanan Tailwind sınıfları
const ETIKET = 'block text-sm font-medium text-slate-700'
const GIRDI_TABAN =
  'mt-1 block w-full rounded-md border px-3 py-2 text-sm shadow-sm ' +
  'focus:outline-none focus:ring-2 focus:ring-blue-500'
const GIRDI = `${GIRDI_TABAN} bg-white`
const HATA_YOK = 'border-slate-300'
const HATA_VAR = 'border-red-500'

// Yazma durduktan sonra tahmine kadar beklenen süre (ms): her tuşta
// sistem alanı zıplamasın diye.
const TAHMIN_GECIKMESI = 400

/** Kayıttaki değerleri form alanlarına çevirir (yıl sayıdan metne, null → ''). */
function kayittanForma(kayit) {
  return {
    metin: kayit.metin ?? '',
    metinIngilizce: kayit.metinIngilizce ?? '', // eski kayıtlarda yok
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
 *  modelDurumu     : useModel() sonucu ({ asama, model, hata, tekrarDene });
 *                    yoksa gösterge çıkmaz ve tahmin yapılmaz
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

  // --- Dil ve çeviri ---
  // Elle seçim: { dil, kaynak: 'elle' | 'kayit' } ya da null (otomatik).
  // Düzenlenen Türkçe kayıt kayıttaki dille açılır; yoksa bir yazım düzeltmesi
  // dili sessizce değiştirip çeviriyi düşürebilirdi.
  const [dilSecimi, setDilSecimi] = useState(() =>
    duzenlenen?.dil === 'tr' ? { dil: 'tr', kaynak: 'kayit' } : null,
  )
  // Language Detector sonucu ({ metin, dil }); API yoksa dil null olur
  const [tespit, setTespit] = useState(null)
  const dil = dilSecimi?.dil ?? otomatikDil(alanlar.metin, tespit?.dil ?? null)
  const dilKaynagi = dilSecimi?.kaynak ?? 'otomatik'
  const ceviri = useCeviri()
  // Çevirinin yapıldığı orijinal metin: sonradan değişirse "Yeniden çevir" uyarısı
  const [cevrilenMetin, setCevrilenMetin] = useState(() =>
    duzenleme && duzenlenen.metinIngilizce ? duzenlenen.metin : null,
  )
  // Model, Türkçe metinde çeviri varsa çeviriyi kullanır
  const modelGirdisi = modelMetni({ dil, metin: alanlar.metin, metinIngilizce: alanlar.metinIngilizce })

  // Yazma durunca dili tespit et (API varsa). Kısa metinde tespit güvenilir
  // olmadığı için yapılmaz; otomatikDil() o zaman karakter kuralını kullanır.
  useEffect(() => {
    const metin = alanlar.metin
    if (metin.trim().length < TESPIT_EN_AZ) return undefined
    let gecersiz = false
    const zamanlayici = setTimeout(async () => {
      const sonuc = await dilTespitEt(metin)
      if (!gecersiz) setTespit({ metin, dil: tespittenDil(sonuc) })
    }, TAHMIN_GECIKMESI)
    return () => {
      gecersiz = true
      clearTimeout(zamanlayici)
    }
  }, [alanlar.metin])

  // --- Model tahmini ---
  const model = modelDurumu?.model ?? null
  // Sistem alanını kim belirliyor? 'model' (öneriyi izler) ya da 'kullanici'
  const [sistemKaynagi, setSistemKaynagi] = useState(() => baslangicSistemKaynagi(duzenlenen))
  // Tahminin yapıldığı metin (modelin girdisi). Yazarken gecikmeyle, butonla
  // hemen güncellenir. Düzenlemede kayıt açılır açılmaz tahmin görünsün diye
  // kaydın model metniyle başlar.
  const [tahminMetni, setTahminMetni] = useState(() => (duzenleme ? modelMetni(duzenlenen) : ''))
  // Tahmin state'te tutulmaz; model ve metinden hesaplanır (~1 ms).
  const tahmin = useMemo(() => guvenliTahmin(model, tahminMetni), [model, tahminMetni])
  // Sistem alanının değeri de hesaplanır: kullanıcı seçmediyse modelin önerisi.
  // Öneriyi state'e kopyalayan bir useEffect gerekmez.
  const sistem = gecerliSistem({ kaynak: sistemKaynagi, secilen: alanlar.sistem, oneri: tahmin?.sistem })
  const modelOnerisiKullaniliyor = tahmin !== null && sistemKaynagi === 'model' && sistem === tahmin.sistem

  // Yazma durunca tahmin metnini güncelle. Metin kısaysa öneri temizlenir:
  // ekrandaki öneri her zaman ekrandaki metne ait olsun.
  useEffect(() => {
    const metin = modelGirdisi
    const zamanlayici = setTimeout(() => {
      setTahminMetni(otomatikTahminYapilirMi(metin) ? metin : '')
    }, TAHMIN_GECIKMESI)
    return () => clearTimeout(zamanlayici) // her tuşta önceki bekleme iptal
  }, [modelGirdisi])

  // Hatalar state'te tutulmaz, her render'da alanlardan hesaplanır:
  // kullanıcı hatayı düzelttiği anda mesaj kendiliğinden kaybolur.
  const hatalar = denendi ? formuDogrula({ ...alanlar, sistem }) : {}
  // Türkçe metin çevirisiz kullanılıyorsa öneri güvenilir değil
  const cevirisizTurkce = dil === 'tr' && modelGirdisi === alanlar.metin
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

  // Kullanıcı listeden seçerse karar artık onundur
  function sistemSec(deger) {
    alanDegistir('sistem', deger)
    setSistemKaynagi('kullanici')
  }

  // Alanı modele geri ver. Kullanıcının eski seçimi de silinir; yoksa
  // öneri sonradan kaybolursa (metin silinirse) eski seçim geri gelirdi.
  function modeleBirak() {
    setAlanlar((onceki) => ({ ...onceki, sistem: '' }))
    setSistemKaynagi('model')
  }

  // "Uygula": kullanıcı seçiminden modelin önerisine dön
  function oneriyiUygula() {
    modeleBirak()
  }

  // "Sistemi tahmin et": beklemeden, her uzunlukta tahmin; alanı modele bırakır
  function hemenTahminEt() {
    setTahminMetni(modelGirdisi)
    modeleBirak()
  }

  function dilSec(yeniDil) {
    setDilSecimi(yeniDil ? { dil: yeniDil, kaynak: 'elle' } : null)
  }

  // "İngilizceye çevir" / "Yeniden çevir". Çevrilen metin saklanır ki orijinal
  // sonradan değişirse uyarı çıksın. Otomatik yeniden çevrilmez: kullanıcının
  // çeviride yaptığı düzeltmeler silinmesin.
  async function ingilizceyeCevir() {
    const kaynakMetin = alanlar.metin
    const sonuc = await ceviri.cevir(kaynakMetin)
    if (sonuc === null) return
    setAlanlar((onceki) => ({ ...onceki, metinIngilizce: sonuc }))
    setCevrilenMetin(kaynakMetin)
  }

  function gonder(olay) {
    olay.preventDefault()
    // Tahmin kaydet anında son metinle yeniden yapılır (gecikmeli tahmin
    // beklenmez). Model yoksa: metin değişmediyse kayıttaki tahmin korunur.
    const sonTahmin = guvenliTahmin(model, modelGirdisi)
    const metinAyni = duzenleme && modelGirdisi === modelMetni(duzenlenen)
    const kayit = {
      ...alanlar,
      dil,
      // Çeviri yalnızca Türkçe metinde saklanır; elle İngilizce işaretlendiyse atılır
      metinIngilizce: dil === 'tr' && alanlar.metinIngilizce.trim() ? alanlar.metinIngilizce : null,
      sistem: gecerliSistem({ kaynak: sistemKaynagi, secilen: alanlar.sistem, oneri: sonTahmin?.sistem }),
      tahminSistem: sonTahmin
        ? sonTahmin.sistem
        : metinAyni
          ? (duzenlenen.tahminSistem ?? null)
          : null,
    }
    const bulunanHatalar = formuDogrula(kayit)
    const ilkHatali = Object.keys(bulunanHatalar)[0]
    if (ilkHatali) {
      setTahminMetni(modelGirdisi) // ekrandaki öneri de son metne yetişsin
      setDenendi(true)
      // Erişilebilirlik: klavye/ekran okuyucu kullanıcısı ilk hataya taşınır
      document.getElementById(`${kimlik}-${ilkHatali}`)?.focus()
      return
    }
    onKaydet(kayit)
    if (duzenleme) return // App düzenlemeyi kapatır; form boş hâliyle yeniden kurulur
    setAlanlar(BOS_FORM)
    setDenendi(false)
    setElektrikliKaynagi('varsayilan')
    setSistemKaynagi('model')
    setTahminMetni('')
    setDilSecimi(null)
    setTespit(null)
    setCevrilenMetin(null)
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
          Şikayet metni <span className="text-red-600">*</span>
          <span className="ml-1 font-normal text-slate-500">(İngilizce; Türkçe yazarsanız çevirebilirsiniz)</span>
        </label>
        <textarea
          ref={metinRef}
          // Düzenleme başlayınca imleç doğrudan metne gelir (sayfa da forma kayar)
          autoFocus={duzenleme}
          {...hataOzellikleri('metin')}
          rows={4}
          lang={dil}
          value={alanlar.metin}
          onChange={(e) => alanDegistir('metin', e.target.value)}
          placeholder="e.g. While driving at 40 mph the engine stalled and the check engine light came on."
          className={`${GIRDI} ${hatalar.metin ? HATA_VAR : HATA_YOK}`}
        />
        <div className="mt-1 flex justify-end text-xs text-slate-500">
          <span className={metinUzunlugu < METIN_EN_AZ ? '' : 'text-green-700'}>
            {metinUzunlugu} / en az {METIN_EN_AZ} karakter
          </span>
        </div>
        {hataMesaji('metin')}
        <DilVeCeviri
          dil={dil}
          dilKaynagi={dilKaynagi}
          onDilSec={dilSec}
          metin={alanlar.metin}
          metinIngilizce={alanlar.metinIngilizce}
          onIngilizceDegistir={(deger) => alanDegistir('metinIngilizce', deger)}
          cevrilenMetin={cevrilenMetin}
          ceviri={ceviri}
          onCevir={ingilizceyeCevir}
        />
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
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={`${kimlik}-sistem`} className={ETIKET}>
              Sistem <span className="text-red-600">*</span>
            </label>
            <button
              type="button"
              onClick={hemenTahminEt}
              disabled={!model || metinUzunlugu === 0}
              title={!model ? 'Model hazır değil' : metinUzunlugu === 0 ? 'Önce şikayet metnini yazın' : undefined}
              className="rounded px-1.5 py-0.5 text-xs font-medium text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-transparent"
            >
              Sistemi tahmin et
            </button>
          </div>
          <select
            {...hataOzellikleri('sistem')}
            value={sistem}
            onChange={(e) => sistemSec(e.target.value)}
            className={`${GIRDI_TABAN} ${modelOnerisiKullaniliyor ? 'bg-blue-50' : 'bg-white'} ${hatalar.sistem ? HATA_VAR : HATA_YOK}`}
          >
            <option value="">Sistem seçin…</option>
            {SISTEMLER.map((s) => (
              <option key={s.deger} value={s.deger}>
                {s.etiket}
              </option>
            ))}
          </select>
          {/* aria-live: öneri değişince ekran okuyucular bildirir */}
          <div aria-live="polite" className="mt-1 space-y-0.5 text-xs">
            {modelOnerisiKullaniliyor && (
              <p className="text-blue-700">Model önerdi. İsterseniz listeden değiştirin.</p>
            )}
            {tahmin && sistemKaynagi === 'kullanici' && sistem !== tahmin.sistem && (
              <p className="text-slate-600">
                Modelin önerisi: <strong>{degereGoreBul(tahmin.sistem).etiket}</strong>
                {' · '}
                <button
                  type="button"
                  onClick={oneriyiUygula}
                  className="font-medium text-blue-700 underline hover:text-blue-800"
                >
                  Uygula
                </button>
              </p>
            )}
            {tahmin && cevirisizTurkce && (
              <p className="text-amber-700">
                Metin Türkçe; model İngilizce metinlerle eğitildiği için çevirisiz öneri güvenilir değil.
              </p>
            )}
          </div>
          {hataMesaji('sistem')}
        </div>
      </div>

      {/* Tahmin varsa: en olası 3 sistem ve destekleyen kelimeler */}
      <TahminPaneli tahmin={tahmin} secilen={sistem} />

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

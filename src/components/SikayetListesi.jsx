import { useId, useState } from 'react'
import { SISTEMLER, degereGoreBul } from '../data/sistemler.js'
import {
  aramaKelimeleri,
  eslesmeAraliklari,
  sikayetleriSuz,
  sistemSayilari,
  vurguParcalari,
} from '../utils/filtre.js'
import SistemRozeti from './SistemRozeti.jsx'

const KISA_METIN_SINIRI = 100

/**
 * Kullanıcı modelin önerisini değiştirdiyse modelin önerdiği sistem; değilse null.
 * Tahmini olmayan kayıtlarda (eski kayıtlar, örnekler, model yüklenemeden
 * girilenler) işaret çıkmaz.
 */
function degistirilenOneri(k) {
  if (!k.tahminSistem || k.tahminSistem === k.sistem) return null
  return degereGoreBul(k.tahminSistem)?.etiket ?? k.tahminSistem
}

/** "FORD F-150 · 2018"; eksik parçalar atlanır, hiçbiri yoksa "—". */
function aracBilgisi(k) {
  const ad = [k.marka, k.model].filter(Boolean).join(' ')
  const parcalar = [ad, k.modelYili].filter(Boolean)
  return parcalar.length > 0 ? parcalar.join(' · ') : '—'
}

function tarihYaz(iso) {
  const tarih = new Date(iso)
  return Number.isNaN(tarih.getTime()) ? '—' : tarih.toLocaleDateString('tr-TR')
}

/** Metni parçalarına göre yazar; eşleşen kısımlar <mark> ile vurgulanır. */
function vurguluMetin(parcalar) {
  return parcalar.map((p, i) =>
    p.vurgu ? (
      <mark key={i} className="rounded-sm bg-yellow-200 px-0.5 text-inherit">
        {p.metin}
      </mark>
    ) : (
      p.metin
    ),
  )
}

const KUCUK_BUTON =
  'rounded px-2 py-1 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-offset-1'

/**
 * Şikayet tablosu.
 * Props:
 *  sikayetler      : gösterilecek kayıtlar
 *  onSil(id)       : silme onaylanınca çağrılır
 *  onDuzenle(id)   : kayıt forma yüklenir
 *  duzenlenenId    : şu an düzenlenen kayıt (satırı vurgulanır)
 *  ornekVar        : listede örnek kayıt var mı (buton metnini belirler)
 *  onOrnekYukle()  / onOrnekKaldir()
 */
export default function SikayetListesi({
  sikayetler,
  onSil,
  onDuzenle,
  duzenlenenId,
  ornekVar,
  onOrnekYukle,
  onOrnekKaldir,
}) {
  // Metni tam açılmış kayıtların kimlikleri. Set: aynı anda birden çok açık olabilir.
  const [acikMetinler, setAcikMetinler] = useState(() => new Set())
  // Silme onayı bekleyen kayıt. Tarayıcının confirm() penceresi yerine satır
  // içinde "Emin misiniz?" sorulur; sayfayı kilitlemez ve tasarıma uyar.
  const [silinecekId, setSilinecekId] = useState(null)
  // Filtreler: yalnızca tabloyu etkiler; özet kartları tüm kayıtları gösterecek.
  const [sistemFiltresi, setSistemFiltresi] = useState('')
  const [sorgu, setSorgu] = useState('')
  const kimlik = useId()

  // Süzülmüş liste state'te tutulmaz, her render'da hesaplanır: kayıt
  // eklenince/silinince ya da filtre değişince kendiliğinden güncel kalır.
  const kelimeler = aramaKelimeleri(sorgu)
  const gorunenler = sikayetleriSuz(sikayetler, { sistem: sistemFiltresi, kelimeler })
  const sayilar = sistemSayilari(sikayetler)
  const filtreAktif = sistemFiltresi !== '' || kelimeler.length > 0

  function filtreleriTemizle() {
    setSistemFiltresi('')
    setSorgu('')
  }

  function metniAcKapa(id) {
    setAcikMetinler((onceki) => {
      const yeni = new Set(onceki) // state'i yerinde değiştirmemek için kopya
      if (yeni.has(id)) yeni.delete(id)
      else yeni.add(id)
      return yeni
    })
  }

  function silmeyiOnayla(id) {
    onSil(id)
    setSilinecekId(null)
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-semibold">
          Şikayetler{' '}
          <span className="text-slate-500">
            ({filtreAktif ? `${gorunenler.length} / ${sikayetler.length}` : sikayetler.length})
          </span>
        </h2>
        {ornekVar ? (
          <button
            type="button"
            onClick={onOrnekKaldir}
            className={`${KUCUK_BUTON} border border-slate-300 text-slate-700 hover:bg-slate-50 focus:ring-slate-400`}
          >
            Örnek verileri kaldır
          </button>
        ) : (
          <button
            type="button"
            onClick={onOrnekYukle}
            className={`${KUCUK_BUTON} border border-blue-300 text-blue-700 hover:bg-blue-50 focus:ring-blue-500`}
          >
            Örnek veri yükle
          </button>
        )}
      </div>

      {sikayetler.length > 0 && (
        <div className="flex flex-wrap items-end gap-3 border-b border-slate-200 px-5 py-3">
          <div className="min-w-56 flex-1">
            <label htmlFor={`${kimlik}-ara`} className="block text-xs font-medium text-slate-600">
              Metinde ara
            </label>
            <input
              id={`${kimlik}-ara`}
              type="search"
              lang="en"
              value={sorgu}
              onChange={(e) => setSorgu(e.target.value)}
              placeholder="ör. engine stall"
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="min-w-48">
            <label htmlFor={`${kimlik}-sistem`} className="block text-xs font-medium text-slate-600">
              Sistem
            </label>
            <select
              id={`${kimlik}-sistem`}
              value={sistemFiltresi}
              onChange={(e) => setSistemFiltresi(e.target.value)}
              className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tüm sistemler ({sikayetler.length})</option>
              {SISTEMLER.map((s) => (
                <option key={s.deger} value={s.deger}>
                  {s.etiket} ({sayilar[s.deger] ?? 0})
                </option>
              ))}
            </select>
          </div>
          {filtreAktif && (
            <button
              type="button"
              onClick={filtreleriTemizle}
              className={`${KUCUK_BUTON} mb-0.5 text-slate-600 hover:bg-slate-100 focus:ring-slate-400`}
            >
              Filtreleri temizle
            </button>
          )}
        </div>
      )}

      {sikayetler.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-slate-500">
          Henüz şikayet yok. Formdan ekleyin ya da örnek verileri yükleyin.
        </p>
      ) : gorunenler.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-slate-500">
          Filtreye uyan şikayet yok.{' '}
          <button type="button" onClick={filtreleriTemizle} className="text-blue-700 underline">
            Filtreleri temizle
          </button>
        </p>
      ) : (
        // Dar ekranlarda tablo yatay kaydırılır; sayfa düzeni bozulmaz
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm md:min-w-[48rem]">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Şikayet</th>
                <th scope="col" className="px-3 py-3 font-medium">Araç</th>
                <th scope="col" className="px-3 py-3 font-medium">EV</th>
                <th scope="col" className="px-3 py-3 font-medium">Sistem</th>
                {/* Dar ekranda tarih gizlenir; tablo daha az kaydırılır */}
                <th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">Tarih</th>
                <th scope="col" className="px-5 py-3 font-medium">
                  <span className="sr-only">İşlemler</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {gorunenler.map((k) => {
                const uzun = k.metin.length > KISA_METIN_SINIRI
                // Kısaltılmış metnin bittiği yer (sondaki boşluk atılır)
                const kesim = k.metin.slice(0, KISA_METIN_SINIRI).trimEnd().length
                const araliklar = eslesmeAraliklari(k.metin, kelimeler)
                // Aranan kelime kısaltılmış kısımda görünmüyorsa satır kendiliğinden açılır.
                // Kullanıcının tıklaması bu durumu tersine çevirir (açık ↔ kapalı).
                const otomatikAcik = uzun && araliklar.some(([, son]) => son > kesim)
                const acik = otomatikAcik !== acikMetinler.has(k.id)
                const modelOnerisi = degistirilenOneri(k) // "model: Motor" işareti için
                const metinDili = k.dil === 'tr' ? 'tr' : 'en' // eski kayıtlar İngilizce
                // Arama yalnızca İngilizce çeviride eşleştiyse orijinalde vurgu olmaz; not düşülür
                const ceviridenEslesti =
                  kelimeler.length > 0 && araliklar.length === 0 && Boolean(k.metinIngilizce)
                const parcalar = vurguParcalari(k.metin, araliklar, uzun && !acik ? kesim : k.metin.length)

                return (
                  <tr
                    key={k.id}
                    className={`align-top ${k.id === duzenlenenId ? 'bg-blue-50' : 'hover:bg-slate-50/60'}`}
                    aria-current={k.id === duzenlenenId ? 'true' : undefined}
                  >
                    <td className="max-w-md px-5 py-3 wrap-anywhere">
                      {k.kaynak === 'ornek' && (
                        <span className="mr-2 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-500">
                          örnek
                        </span>
                      )}
                      {metinDili === 'tr' && (
                        <span
                          title={k.metinIngilizce ? 'Türkçe şikayet; model İngilizce çevirisini kullandı' : 'Türkçe şikayet; çevirisi yok'}
                          className="mr-2 rounded bg-red-50 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-red-700"
                        >
                          TR
                        </span>
                      )}
                      {uzun ? (
                        // Uzun metin tıklanabilir: buton olduğu için klavyeyle de açılır
                        <button
                          type="button"
                          lang={metinDili}
                          onClick={() => metniAcKapa(k.id)}
                          aria-expanded={acik}
                          title={acik ? 'Kısalt' : 'Tamamını göster'}
                          className="text-left text-slate-800 hover:text-blue-700 focus:outline-none focus-visible:underline"
                        >
                          {vurguluMetin(parcalar)}
                          {!acik && '…'}
                          <span className="ml-1 whitespace-nowrap text-xs text-blue-600">
                            {acik ? 'kısalt' : 'devamı'}
                          </span>
                        </button>
                      ) : (
                        <span lang={metinDili} className="text-slate-800">
                          {vurguluMetin(parcalar)}
                        </span>
                      )}
                      {ceviridenEslesti && (
                        <span className="ml-1 text-xs text-slate-500">(İngilizce çeviride eşleşti)</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-700">{aracBilgisi(k)}</td>
                    <td className="px-3 py-3">
                      {k.elektrikli ? (
                        <span className="rounded bg-green-50 px-1.5 py-0.5 text-xs font-medium text-green-700">
                          Evet
                        </span>
                      ) : (
                        <span className="text-slate-400">Hayır</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <SistemRozeti deger={k.sistem} />
                      {modelOnerisi && (
                        <p
                          className="mt-1 whitespace-nowrap text-[11px] text-slate-500"
                          title="Model bu sistemi önermişti; kayıtta kullanıcının seçimi var."
                        >
                          model: {modelOnerisi}
                        </p>
                      )}
                    </td>
                    <td className="hidden whitespace-nowrap px-3 py-3 text-slate-500 md:table-cell">
                      {tarihYaz(k.olusturmaTarihi)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right">
                      {silinecekId === k.id ? (
                        <span className="inline-flex items-center gap-1">
                          <span className="text-xs text-slate-600">Emin misiniz?</span>
                          <button
                            type="button"
                            onClick={() => silmeyiOnayla(k.id)}
                            className={`${KUCUK_BUTON} bg-red-600 text-white hover:bg-red-700 focus:ring-red-500`}
                          >
                            Evet, sil
                          </button>
                          <button
                            type="button"
                            onClick={() => setSilinecekId(null)}
                            className={`${KUCUK_BUTON} text-slate-600 hover:bg-slate-100 focus:ring-slate-400`}
                          >
                            Vazgeç
                          </button>
                        </span>
                      ) : k.id === duzenlenenId ? (
                        <span className="text-xs font-medium text-blue-700">Düzenleniyor</span>
                      ) : (
                        <span className="inline-flex gap-1">
                          <button
                            type="button"
                            onClick={() => onDuzenle(k.id)}
                            aria-label={`Şikayeti düzenle: ${k.metin.slice(0, 40)}`}
                            className={`${KUCUK_BUTON} text-blue-700 hover:bg-blue-50 focus:ring-blue-500`}
                          >
                            Düzenle
                          </button>
                          <button
                            type="button"
                            onClick={() => setSilinecekId(k.id)}
                            aria-label={`Şikayeti sil: ${k.metin.slice(0, 40)}`}
                            className={`${KUCUK_BUTON} text-red-600 hover:bg-red-50 focus:ring-red-500`}
                          >
                            Sil
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

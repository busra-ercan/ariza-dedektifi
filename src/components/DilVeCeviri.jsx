import { useId } from 'react'

const BAGLANTI =
  'font-medium text-blue-700 underline hover:text-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm'

/**
 * Şikayet metninin altındaki dil satırı ve Türkçe → İngilizce çeviri bölümü.
 * Props:
 *  dil, dilKaynagi      : formun belirlediği dil ('tr' | 'en') ve kaynağı
 *                         ('otomatik' | 'elle' | 'kayit': düzenlenen kayıttan)
 *  onDilSec(dil | null)  : dili elle seç; null → otomatiğe dön
 *  metin                 : orijinal şikayet metni
 *  metinIngilizce, onIngilizceDegistir : çeviri kutusu
 *  cevrilenMetin         : çevirinin yapıldığı orijinal metin (değiştiyse uyarı)
 *  ceviri                : useCeviri() sonucu
 *  onCevir()             : "İngilizceye çevir" / "Yeniden çevir"
 */
export default function DilVeCeviri({
  dil,
  dilKaynagi,
  onDilSec,
  metin,
  metinIngilizce,
  onIngilizceDegistir,
  cevrilenMetin,
  ceviri,
  onCevir,
}) {
  const kimlik = useId()
  if (metin.trim() === '') return null

  const turkce = dil === 'tr'
  const ceviriVar = cevrilenMetin !== null || metinIngilizce !== ''
  const eskimis = cevrilenMetin !== null && cevrilenMetin !== metin
  const calisiyor = ceviri.asama === 'indiriliyor' || ceviri.asama === 'ceviriyor'

  return (
    <div className="mt-2 space-y-2 text-xs">
      {/* Dil satırı: otomatik algılanır, her durumda elle değiştirilebilir */}
      <p className="text-slate-600">
        Metin dili: <strong>{turkce ? 'Türkçe' : 'İngilizce'}</strong>
        {{ otomatik: ' (otomatik)', elle: ' (elle seçildi)', kayit: ' (kayıttan)' }[dilKaynagi]}
        {' · '}
        <button type="button" onClick={() => onDilSec(turkce ? 'en' : 'tr')} className={BAGLANTI}>
          {turkce ? 'Metin İngilizce' : 'Metin Türkçe'}
        </button>
        {dilKaynagi !== 'otomatik' && (
          <>
            {' · '}
            <button type="button" onClick={() => onDilSec(null)} className={BAGLANTI}>
              Otomatik algıla
            </button>
          </>
        )}
      </p>

      {turkce && ceviri.destek === 'yok' && (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-amber-800">
          Otomatik çeviri bu tarayıcıda desteklenmiyor, lütfen İngilizce yazın ya da masaüstü
          Chrome kullanın.
        </p>
      )}

      {turkce && ceviri.destek === 'var' && (
        <div className="space-y-2">
          {!ceviriVar && !calisiyor && (
            <button
              type="button"
              onClick={onCevir}
              className="rounded-md border border-blue-300 bg-white px-3 py-1.5 font-medium text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              İngilizceye çevir
            </button>
          )}

          {ceviri.asama === 'indiriliyor' && (
            <div role="status" className="space-y-1">
              <p className="text-slate-600">
                Dil paketi indiriliyor (yalnızca ilk çeviride)… %{Math.round((ceviri.ilerleme ?? 0) * 100)}
              </p>
              <progress
                max={1}
                value={ceviri.ilerleme ?? 0}
                aria-label="Dil paketi indirme ilerlemesi"
                className="h-1.5 w-full max-w-xs overflow-hidden rounded-full [&::-moz-progress-bar]:bg-blue-600 [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:bg-blue-600"
              />
            </div>
          )}
          {ceviri.asama === 'ceviriyor' && (
            <p role="status" className="text-slate-600">
              Çevriliyor…
            </p>
          )}
          {ceviri.asama === 'hata' && (
            <p role="alert" className="text-red-700">
              {ceviri.hata}
            </p>
          )}
        </div>
      )}

      {/* Çeviri kutusu: düzenlenebilir; model bu metinle tahmin yapar */}
      {turkce && ceviriVar && (
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor={`${kimlik}-ingilizce`} className="text-sm font-medium text-slate-700">
              İngilizce metin <span className="font-normal text-slate-500">(model bunu kullanır)</span>
            </label>
            {eskimis && ceviri.destek === 'var' && !calisiyor && (
              <span className="text-amber-700">
                Orijinal metin çeviriden sonra değişti ·{' '}
                <button type="button" onClick={onCevir} className={BAGLANTI}>
                  Yeniden çevir
                </button>
              </span>
            )}
          </div>
          <textarea
            id={`${kimlik}-ingilizce`}
            rows={3}
            lang="en"
            value={metinIngilizce}
            onChange={(e) => onIngilizceDegistir(e.target.value)}
            className="mt-1 block w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      )}
    </div>
  )
}

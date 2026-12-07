import { useMemo } from 'react'
import { degereGoreBul } from '../data/sistemler.js'
import { ozetHesapla, yuzdeYaz } from '../utils/istatistik.js'
import SistemRozeti from './SistemRozeti.jsx'

function Kart({ baslik, children }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <dt className="text-sm font-medium text-slate-500">{baslik}</dt>
      <dd className="mt-2">{children}</dd>
    </div>
  )
}

const BUYUK_SAYI = 'text-3xl font-bold tracking-tight text-slate-900'
const ALT_YAZI = 'mt-1 text-xs text-slate-500'

/**
 * Üstteki üç özet kartı. Filtrelerden etkilenmez, tüm kayıtları özetler.
 * Hesaplar istatistik.js'de; useMemo yalnızca kayıtlar değişince yeniden hesaplatır.
 */
export default function OzetKartlari({ sikayetler }) {
  const ozet = useMemo(() => ozetHesapla(sikayetler), [sikayetler])
  const { toplam, ornekSayisi, evSayisi, evOrani, enSik } = ozet

  return (
    <dl className="grid gap-4 sm:grid-cols-3">
      <Kart baslik="Toplam şikayet">
        <p className={BUYUK_SAYI}>{toplam}</p>
        <p className={ALT_YAZI}>
          {ornekSayisi > 0 ? `${toplam - ornekSayisi} kullanıcı, ${ornekSayisi} örnek` : 'Tümü kullanıcı kaydı'}
        </p>
      </Kart>

      <Kart baslik="EV şikayet oranı">
        <p className={BUYUK_SAYI}>{yuzdeYaz(evOrani)}</p>
        <p className={ALT_YAZI}>
          {toplam === 0 ? 'Henüz kayıt yok' : `${toplam} şikayetin ${evSayisi} tanesi elektrikli araç`}
        </p>
      </Kart>

      <Kart baslik="En sık sistem">
        {enSik === null ? (
          <>
            <p className={BUYUK_SAYI}>—</p>
            <p className={ALT_YAZI}>Henüz kayıt yok</p>
          </>
        ) : (
          <>
            {/* Eşitlik varsa hepsi gösterilir; birini seçmek yanıltıcı olurdu */}
            <div className="flex min-h-9 flex-wrap items-center gap-1.5">
              {enSik.sistemler.length <= 3 ? (
                enSik.sistemler.map((d) => <SistemRozeti key={d} deger={d} />)
              ) : (
                <span className="text-lg font-semibold text-slate-700">
                  {enSik.sistemler.length} sistem eşit
                </span>
              )}
            </div>
            <p className={ALT_YAZI}>
              {enSik.sistemler.length === 1
                ? `${enSik.sayi} şikayet (${yuzdeYaz(enSik.oran)})`
                : enSik.sistemler.length <= 3
                  ? `Eşit: her biri ${enSik.sayi} şikayet (${yuzdeYaz(enSik.oran)})`
                  : `Her biri ${enSik.sayi} şikayet: ${enSik.sistemler.map((d) => degereGoreBul(d).etiket).join(', ')}`}
            </p>
          </>
        )}
      </Kart>
    </dl>
  )
}

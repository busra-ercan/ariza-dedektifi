import { skorYaz } from '../utils/tahmin.js'

/**
 * Modelin tahminini açıklayan panel: en olası 3 sistem (göreli skor çubuğu)
 * ve kazanan sistemi destekleyen kelimeler.
 * Props:
 *  tahmin  : sistemiTahminEt() sonucu (null ise panel çıkmaz)
 *  secilen : formda şu an seçili sistem (satırında "seçili" yazar)
 */
export default function TahminPaneli({ tahmin, secilen }) {
  if (!tahmin) return null
  const kazanan = tahmin.ilk3[0]

  return (
    <section
      aria-label="Model tahmini"
      className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm"
    >
      <h3 className="font-medium text-slate-800">Model tahmini</h3>
      <p className="text-xs text-slate-500">
        Skorlar olasılık değildir. Çubuklar, sistemin 10 sistem içindeki göreli yerini gösterir.
      </p>

      <ol className="mt-3 space-y-2">
        {tahmin.ilk3.map((s, sira) => (
          <li key={s.deger} className="grid grid-cols-[6.5rem_1fr_3rem] items-center gap-2 sm:grid-cols-[9rem_1fr_3.5rem] sm:gap-3">
            <span className={`truncate ${sira === 0 ? 'font-semibold text-slate-900' : 'text-slate-700'}`}>
              {sira + 1}. {s.etiket}
              {s.deger === secilen && <span className="ml-1 text-xs font-normal text-blue-700">(seçili)</span>}
            </span>
            {/* Çubuk yalnızca görsel; değer yanındaki skor yazısında */}
            <span aria-hidden="true" className="h-2.5 rounded-full bg-slate-200">
              <span
                className={`block h-full rounded-full ${sira === 0 ? 'bg-blue-600' : 'bg-slate-400'}`}
                // Genişlik veriden geldiği için satır içi stil (Tailwind sınıfı dinamik üretilemez).
                // En az %2: en düşük skorlu sistem de görünür bir çubukla gösterilsin.
                style={{ width: `${Math.max(s.goreli * 100, 2)}%` }}
              />
            </span>
            <span className="text-right font-mono text-xs tabular-nums text-slate-600">
              {skorYaz(s.skor)}
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-4">
        <h4 className="text-xs font-medium text-slate-600">
          "{kazanan.etiket}" kararını destekleyen kelimeler
        </h4>
        {tahmin.destekleyen.length > 0 ? (
          <ul className="mt-1.5 flex flex-wrap gap-1.5" lang="en">
            {tahmin.destekleyen.map((k) => (
              <li
                key={k.terim}
                title={`Katkı: ${skorYaz(k.katki)}`}
                className="rounded-full border border-blue-200 bg-white px-2 py-0.5 text-xs text-blue-800"
              >
                {k.terim}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-xs text-slate-500">
            Öne çıkan bir kelime yok; karar kelime parçalarına (karakter n-gramlarına) ve modelin sabit terimine dayanıyor.
          </p>
        )}
      </div>
    </section>
  )
}

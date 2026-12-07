/**
 * Modelin yüklenme durumunu gösteren küçük gösterge (formun başlığında).
 * Props: asama ('yukleniyor' | 'hazir' | 'hata'), hata (mesaj), onTekrarDene
 */
export default function ModelDurumu({ asama, hata, onTekrarDene }) {
  return (
    // role=status: durum değişince ekran okuyucular bildirir
    <div role="status" className="flex items-center gap-2 text-xs">
      {asama === 'yukleniyor' && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
          <span
            aria-hidden="true"
            className="h-3 w-3 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600"
          />
          Model yükleniyor…
        </span>
      )}

      {asama === 'hazir' && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-green-700">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-green-500" />
          Model hazır
        </span>
      )}

      {asama === 'hata' && (
        <>
          <span
            title={hata ?? undefined} // ayrıntılı hata fareyle üzerine gelince
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-amber-800"
          >
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-amber-500" />
            Model yüklenemedi, sistemi elle seçin
          </span>
          <button
            type="button"
            onClick={onTekrarDene}
            className="rounded px-1.5 py-0.5 font-medium text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Tekrar dene
          </button>
        </>
      )}
    </div>
  )
}

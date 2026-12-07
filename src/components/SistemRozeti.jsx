import { degereGoreBul } from '../data/sistemler.js'

// Rozet ikonları. Yeni ikon eklemek için buraya bir SVG ekleyip
// sistemler.js'de ilgili sisteme ikon: 'ad' yazmak yeterli.
const IKONLAR = {
  simsek: (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-3.5 w-3.5">
      <path d="M11.3 1.05a.75.75 0 0 1 .43.83L10.66 7.5h5.09a.75.75 0 0 1 .56 1.25l-7.5 8.5a.75.75 0 0 1-1.3-.63l1.07-5.62H3.5a.75.75 0 0 1-.56-1.25l7.5-8.5a.75.75 0 0 1 .86-.2Z" />
    </svg>
  ),
}

/** Sisteme göre renkli rozet. Tanınmayan bir değer gelirse gri rozetle olduğu gibi gösterir. */
export default function SistemRozeti({ deger }) {
  const sistem = degereGoreBul(deger)
  const renk = sistem?.rozet ?? 'bg-slate-100 text-slate-700 ring-slate-500/20'
  const ikon = sistem?.ikon ? IKONLAR[sistem.ikon] : null
  // İkonlu (öne çıkarılan) rozetin yazısı da biraz kalın
  const kalinlik = ikon ? 'font-semibold' : 'font-medium'

  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs ${kalinlik} ring-1 ring-inset ${renk}`}
    >
      {ikon}
      {sistem?.etiket ?? deger ?? 'Bilinmiyor'}
    </span>
  )
}

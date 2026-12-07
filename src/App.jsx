import SikayetFormu from './components/SikayetFormu.jsx'
import SikayetListesi from './components/SikayetListesi.jsx'
import { elektrikliMi } from './data/markalar.js'
import { ORNEK_SIKAYETLER } from './data/ornekSikayetler.js'
import { useSikayetler } from './hooks/useSikayetler.js'

function App() {
  const { sikayetler, ekle, sil, topluEkle, kaynagaGoreSil, kayitHatasi } = useSikayetler()
  const ornekVar = sikayetler.some((k) => k.kaynak === 'ornek')

  function ornekleriYukle() {
    // Elektrikli bilgisi formdakiyle aynı kuraldan (elektrikli_mi) hesaplanır
    const ornekler = ORNEK_SIKAYETLER.map((o) => ({ ...o, elektrikli: elektrikliMi(o.marka, o.model) }))
    topluEkle(ornekler, 'ornek')
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-5">
          <h1 className="text-2xl font-bold">Arıza Dedektifi</h1>
          <p className="text-sm text-slate-600">
            NHTSA araç şikayetlerini kaydedin ve araç sistemine göre inceleyin.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {kayitHatasi && (
          <div role="alert" className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">
            Son değişiklik tarayıcıya kaydedilemedi (depolama dolu ya da engellenmiş olabilir).
            Sayfayı yenilerseniz bu değişiklik kaybolur.
          </div>
        )}

        <SikayetFormu onKaydet={ekle} />

        <SikayetListesi
          sikayetler={sikayetler}
          onSil={sil}
          ornekVar={ornekVar}
          onOrnekYukle={ornekleriYukle}
          onOrnekKaldir={() => kaynagaGoreSil('ornek')}
        />
      </main>
    </div>
  )
}

export default App

import SikayetFormu from './components/SikayetFormu.jsx'
import { useSikayetler } from './hooks/useSikayetler.js'

function App() {
  const { sikayetler, ekle, kayitHatasi } = useSikayetler()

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

        {/* Geçici: tablo 5. adımda gelecek */}
        <p className="text-sm text-slate-500">Kayıtlı şikayet sayısı: {sikayetler.length}</p>
      </main>
    </div>
  )
}

export default App

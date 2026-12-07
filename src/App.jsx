import { useState } from 'react'
import OzetKartlari from './components/OzetKartlari.jsx'
import SikayetFormu from './components/SikayetFormu.jsx'
import SikayetListesi from './components/SikayetListesi.jsx'
import { elektrikliMi } from './data/markalar.js'
import { ORNEK_SIKAYETLER } from './data/ornekSikayetler.js'
import { useModel } from './hooks/useModel.js'
import { useSikayetler } from './hooks/useSikayetler.js'

function App() {
  const { sikayetler, ekle, guncelle, sil, topluEkle, kaynagaGoreSil, kayitHatasi } = useSikayetler()
  const ornekVar = sikayetler.some((k) => k.kaynak === 'ornek')
  // Model uygulama açılınca bir kez yüklenir; form, hata olsa da elle çalışır
  const modelDurumu = useModel()

  // Düzenleme: yalnızca kimlik tutulur, kaydın kendisi listeden bulunur.
  // Kayıt bu sırada silinirse (ya da örnekler kaldırılırsa) bulunamaz ve
  // form kendiliğinden "Yeni şikayet" hâline döner.
  const [duzenlenenId, setDuzenlenenId] = useState(null)
  const duzenlenen = sikayetler.find((k) => k.id === duzenlenenId) ?? null
  const [formMesaji, setFormMesaji] = useState('')

  function duzenlemeyeBasla(id) {
    setDuzenlenenId(id)
    setFormMesaji('')
  }

  function formuKaydet(alanlar) {
    if (duzenlenen) {
      guncelle(duzenlenen.id, alanlar)
      setDuzenlenenId(null)
      setFormMesaji('Şikayet güncellendi.')
    } else {
      ekle(alanlar) // "kaydedildi" mesajını form kendisi gösterir
    }
  }

  function duzenlemedenVazgec() {
    setDuzenlenenId(null)
    setFormMesaji('')
  }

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

        <OzetKartlari sikayetler={sikayetler} />

        {/* key değişince form baştan kurulur: düzenlenecek kaydın değerleriyle
            ya da boş olarak. Böylece eski kaydın değerleri forma karışmaz. */}
        <SikayetFormu
          key={duzenlenen?.id ?? 'yeni'}
          duzenlenen={duzenlenen}
          onKaydet={formuKaydet}
          onVazgec={duzenlemedenVazgec}
          baslangicMesaji={formMesaji}
          modelDurumu={modelDurumu}
        />

        <SikayetListesi
          sikayetler={sikayetler}
          onSil={sil}
          onDuzenle={duzenlemeyeBasla}
          duzenlenenId={duzenlenen?.id ?? null}
          ornekVar={ornekVar}
          onOrnekYukle={ornekleriYukle}
          onOrnekKaldir={() => kaynagaGoreSil('ornek')}
        />
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-8 text-xs text-slate-500">
        Veriler yalnızca bu tarayıcıda (LocalStorage) saklanır; başka bir cihazda ya da
        tarayıcıda görünmez, tarayıcı verileri silinirse kaybolur.
      </footer>
    </div>
  )
}

export default App

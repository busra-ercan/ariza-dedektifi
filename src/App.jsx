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
            Sürücü anlatımından arızalı sisteme: Şikayet metninden araç sistemi tahmini ve arıza kaydı.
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

      <footer className="mx-auto max-w-6xl border-t border-slate-200 px-4 py-6 text-xs leading-relaxed text-slate-500">
        <ul className="space-y-1">
          <li>
            Tahminler yönlendirme amaçlıdır, profesyonel arıza teşhisinin yerini almaz. Güvenlikle
            ilgili bir sorunda yetkili servise başvurun.
          </li>
          <li>
            Model: ABD NHTSA 2020–2024 kamuya açık şikayet verisiyle eğitilmiş TF-IDF + Linear SVM
            (test makro F1: 0,897). Bu uygulama NHTSA ile bağlantılı değildir.
          </li>
          <li>
            Gizlilik: Veriler yalnızca bu tarayıcıda saklanır; çeviri cihaz içinde yapılır, şikayet
            metni hiçbir sunucuya gönderilmez.
          </li>
          <li>
            Büşra Ercan ·{' '}
            <a
              href="https://github.com/busra-ercan/ariza-dedektifi"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-slate-700"
            >
              GitHub
            </a>{' '}
            ·{' '}
            <a
              href="https://github.com/busra-ercan/vehicle-complaint-nlp-deep-learning"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-slate-700"
            >
              Model eğitimi
            </a>
          </li>
        </ul>
      </footer>
    </div>
  )
}

export default App

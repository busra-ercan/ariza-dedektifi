// Testlerin ortak ortamı.
// - jsdom: Node içinde sahte bir tarayıcı (document, window, localStorage)
// - Vite: JSX bileşenlerini uygulamadaki gibi derleyip yükler
// - Gerçek model dosyaları (public/model)
// Testler proje kökünden çalıştırılır: npm test

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { JSDOM } from 'jsdom'

export const KOK = fileURLToPath(new URL('..', import.meta.url))

/** public/model'deki dosyalar (ham baytlar) */
export const MODEL_DOSYALARI = {
  '/model/model.json': readFileSync(`${KOK}public/model/model.json`),
  '/model/model.bin': readFileSync(`${KOK}public/model/model.bin`),
}

/**
 * Sahte tarayıcıyı kurar ve React + Vite'ı hazırlar.
 * Dönen nesne: React, act, render(element), kap (kök DOM öğesi),
 * yukle(yol) (Vite ile modül yükleme), model (kurulmuş gerçek model), kapat()
 */
export async function ortamKur() {
  const dom = new JSDOM('<!doctype html><body></body>', {
    url: 'http://localhost/', // localStorage için gerekli
    pretendToBeVisual: true,
  })
  // react-dom yüklenmeden ÖNCE global tarayıcı nesneleri tanımlanmalı
  for (const ad of ['window', 'document', 'navigator', 'HTMLElement', 'Node', 'Event', 'localStorage']) {
    Object.defineProperty(globalThis, ad, {
      value: ad === 'window' ? dom.window : dom.window[ad],
      configurable: true,
      writable: true,
    })
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true // React'e "test ortamındasın" der

  const React = (await import('react')).default
  const { createRoot } = await import('react-dom/client')
  const { createServer } = await import('vite')
  const sunucu = await createServer({
    root: KOK,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
  })
  const yukle = (yol) => sunucu.ssrLoadModule(yol)

  const { modeliKur } = await yukle('/src/utils/model.js')
  const bin = MODEL_DOSYALARI['/model/model.bin']
  const model = modeliKur(
    JSON.parse(MODEL_DOSYALARI['/model/model.json']),
    bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength),
  )

  const kap = document.createElement('div')
  document.body.append(kap)
  let kokOge = null
  const { act } = React

  return {
    React,
    act,
    kap,
    yukle,
    model,
    async render(oge) {
      if (kokOge) act(() => kokOge.unmount())
      kap.replaceChildren()
      kokOge = createRoot(kap)
      await act(async () => kokOge.render(oge))
    },
    async kapat() {
      if (kokOge) act(() => kokOge.unmount())
      await sunucu.close()
    },
  }
}

// ---------------------------------------------------------------------------
// Kullanıcı etkileşimleri. React, değeri kendi izlediği için doğrudan
// el.value = ... yetmez; tarayıcının yerleşik setter'ı çağrılıp olay gönderilir.
// ---------------------------------------------------------------------------

export function etkilesimler(act) {
  function degerVer(el, deger, olay) {
    const proto = Object.getPrototypeOf(el)
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, deger)
    el.dispatchEvent(new window.Event(olay, { bubbles: true }))
  }
  return {
    bekle: (ms) => act(() => new Promise((r) => setTimeout(r, ms))),
    yaz: (el, metin) => act(async () => degerVer(el, metin, 'input')),
    sec: (el, deger) => act(async () => degerVer(el, deger, 'change')),
    tikla: (el) => act(async () => el.click()),
    gonder: (form) =>
      act(async () => form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }))),
  }
}

/** Metni tam olarak buna eşit olan butonlar (kapsam içinde) */
export function butonlar(kapsam, yazi) {
  return [...kapsam.querySelectorAll('button')].filter((b) => b.textContent.trim() === yazi)
}

// ---------------------------------------------------------------------------
// Sonuç toplama: her kontrol ✓/✗ yazar; biri bile başarısızsa çıkış kodu 1
// olur ve npm test başarısız sayılır.
// ---------------------------------------------------------------------------

export function denetci(baslik) {
  let gecen = 0
  let toplam = 0
  console.log(`\n${baslik}`)
  return {
    kontrol(ad, kosul, ek = '') {
      toplam++
      if (kosul) gecen++
      console.log(`  ${kosul ? '✓' : '✗'} ${ad}${ek ? `  (${ek})` : ''}`)
    },
    bitir() {
      console.log(`  ${gecen}/${toplam} geçti`)
      if (gecen !== toplam) process.exitCode = 1
    },
  }
}

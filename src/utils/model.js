// Ödev 2'deki TF-IDF + LinearSVC modelinin JavaScript karşılığı.
// Python tarafındaki metin_temizle() ve scikit-learn TfidfVectorizer davranışını birebir taklit eder.
// Kullanım:
//   const model = await modeliYukle("/model");      // model.json + model.bin
//   const sonuc = tahminEt(model, "The brake pedal went to the floor...");

// ---------------------------------------------------------------------------
// 1) Metin temizleme (notebook, hücre 18: metin_temizle)
// Python'un \b ve \d ifadeleri Unicode'a duyarlıdır; aynı davranış için
// sınırlar harf/rakam/alt çizgi kontrolüyle açıkça yazıldı.
// ---------------------------------------------------------------------------
const W = "[\\p{L}\\p{N}_]";
const KAMPANYA = new RegExp(`(?<!${W})\\p{Nd}{2}[a-z]\\p{Nd}{6}(?!${W})`, "gu");
const MASKE = new RegExp(`(?<!${W})x{2,}(?!${W})`, "gu");
const SISTEM_PARANTEZ =
  /\([^)]*(system|brake|steering|engine|power train|air bag|structure|suspension|collision|propulsion)[^)]*\)?/g;

export function metinTemizle(metin) {
  let m = String(metin).toLowerCase();
  m = m.replace(SISTEM_PARANTEZ, " "); // "(electrical system ...)" -> etiket sızıntısı
  m = m.replace(KAMPANYA, " "); // geri çağırma kampanya numaraları
  m = m.replace(MASKE, " "); // NHTSA kişisel bilgi maskeleri
  m = m.replace(/[^a-z0-9' ]/g, " ");
  return m.replace(/\s+/g, " ").trim();
}

// ---------------------------------------------------------------------------
// 2) Özellik çıkarma (scikit-learn analyzer'ları)
// ---------------------------------------------------------------------------
function kelimeNgramlari(metin, stopWords, [minN, maxN]) {
  // token_pattern (?u)\b\w\w+\b ; temiz metinde yalnızca a-z0-9 ve ' kalır
  const tokenler = (metin.match(/\b\w\w+\b/g) || []).filter((t) => !stopWords.has(t));
  const sonuc = [];
  for (let n = minN; n <= maxN; n++) {
    for (let i = 0; i + n <= tokenler.length; i++) sonuc.push(tokenler.slice(i, i + n).join(" "));
  }
  return sonuc;
}

function karakterNgramlari(metin, [minN, maxN]) {
  // analyzer="char_wb": her kelime boşlukla çevrelenir, n-gramlar kelime içinde üretilir
  const sonuc = [];
  for (const kelime of metin.replace(/\s\s+/g, " ").split(/\s+/).filter(Boolean)) {
    const w = " " + kelime + " ";
    for (let n = minN; n <= maxN; n++) {
      let ofset = 0;
      sonuc.push(w.slice(ofset, ofset + n));
      while (ofset + n < w.length) {
        ofset++;
        sonuc.push(w.slice(ofset, ofset + n));
      }
      if (ofset === 0) break; // kısa kelime bir kez sayılır
    }
  }
  return sonuc;
}

// Bir blok için TF-IDF vektörü: sublinear_tf, idf, L2 normalizasyon.
// Dönen: [{indeks, deger, terim}] (yalnızca sözlükte olan terimler)
function tfidfVektoru(ngramlar, blok) {
  const sayim = new Map();
  for (const g of ngramlar) {
    const i = blok.sozluk.get(g);
    if (i !== undefined) sayim.set(i, (sayim.get(i) || 0) + 1);
  }
  const ozellikler = [];
  let karelerToplami = 0;
  for (const [i, tf] of sayim) {
    const deger = (1 + Math.log(tf)) * blok.idf[i];
    ozellikler.push({ indeks: blok.baslangic + i, deger, terim: blok.terimler[i] });
    karelerToplami += deger * deger;
  }
  const norm = Math.sqrt(karelerToplami) || 1;
  for (const o of ozellikler) o.deger /= norm;
  return ozellikler;
}

// ---------------------------------------------------------------------------
// 3) Model yükleme
// ---------------------------------------------------------------------------
export function modeliKur(meta, binTampon) {
  const sinifSayisi = meta.siniflar.length;
  let bayt = 0;
  let baslangic = 0;
  const bloklar = meta.bloklar.map((b) => {
    const n = b.terimler.length;
    const idf = new Float32Array(binTampon.slice(bayt, bayt + 4 * n));
    bayt += 4 * n;
    const blok = { ...b, idf, baslangic, sozluk: new Map(b.terimler.map((t, i) => [t, i])) };
    baslangic += n;
    return blok;
  });
  const agirlik = new Int16Array(binTampon.slice(bayt, bayt + 2 * baslangic * sinifSayisi));
  return {
    siniflar: meta.siniflar,
    sabit: meta.sabit,
    olcek: meta.agirlik_olcegi,
    stopWords: new Set(meta.stop_words),
    bloklar,
    agirlik,
  };
}

export async function modeliYukle(taban = "/model") {
  const [meta, bin] = await Promise.all([
    fetch(`${taban}/model.json`).then((r) => r.json()),
    fetch(`${taban}/model.bin`).then((r) => r.arrayBuffer()),
  ]);
  return modeliKur(meta, bin);
}

// ---------------------------------------------------------------------------
// 4) Tahmin
// ---------------------------------------------------------------------------
export function tahminEt(model, hamMetin, { ilkK = 3, katkiSayisi = 8 } = {}) {
  const metin = metinTemizle(hamMetin);
  const K = model.siniflar.length;
  const ozellikler = [];
  for (const blok of model.bloklar) {
    const ngramlar =
      blok.analyzer === "word"
        ? kelimeNgramlari(metin, model.stopWords, blok.ngram)
        : karakterNgramlari(metin, blok.ngram);
    for (const o of tfidfVektoru(ngramlar, blok)) ozellikler.push({ ...o, blok: blok.ad });
  }

  // karar skoru = x · w + b  (LinearSVC decision_function)
  const skorlar = [...model.sabit];
  for (const o of ozellikler) {
    const satir = o.indeks * K;
    for (let k = 0; k < K; k++) skorlar[k] += o.deger * model.agirlik[satir + k] * model.olcek;
  }

  const sirali = skorlar.map((skor, i) => ({ sinif: model.siniflar[i], indeks: i, skor }))
    .sort((a, b) => b.skor - a.skor);
  const kazanan = sirali[0];

  // Kazanan sınıfa en çok katkı veren kelime terimleri (vurgulama için).
  // Karakter n-gramları ayrıca toplanır; tek tek gösterilmeleri anlamlı değil.
  const katkilar = ozellikler
    .filter((o) => o.blok === "kelime")
    .map((o) => ({ terim: o.terim, katki: o.deger * model.agirlik[o.indeks * K + kazanan.indeks] * model.olcek }))
    .sort((a, b) => b.katki - a.katki);

  return {
    sinif: kazanan.sinif,
    ilkK: sirali.slice(0, ilkK),
    skorlar,
    destekleyen: katkilar.filter((k) => k.katki > 0).slice(0, katkiSayisi),
    karsi: katkilar.filter((k) => k.katki < 0).slice(-katkiSayisi).reverse(),
    temizMetin: metin,
    bosMu: ozellikler.length === 0,
  };
}

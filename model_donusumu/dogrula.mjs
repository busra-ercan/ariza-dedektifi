// JavaScript modelini Python referansıyla karşılaştırır.
// Kullanım: node dogrula.mjs   (cikti/model ve test_verisi.json gerekir)
import { readFileSync } from "node:fs";
import { modeliKur, metinTemizle, tahminEt } from "../src/utils/model.js";

const meta = JSON.parse(readFileSync("public/model/model.json", "utf8"));
const bin = readFileSync("public/model/model.bin");
const model = modeliKur(meta, bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength));
const veri = JSON.parse(readFileSync("model_donusumu/test_verisi.json", "utf8"));

let temizFark = 0, sinifFark = 0, maksSkorFark = 0;
const ornekHatalar = [];
const t0 = performance.now();
for (const d of veri) {
  const temiz = metinTemizle(d.metin);
  if (temiz !== d.temiz) {
    temizFark++;
    if (ornekHatalar.length < 5) ornekHatalar.push({ tur: "temizleme", js: temiz, py: d.temiz });
  }
  const s = tahminEt(model, d.metin);
  const sinifJs = model.siniflar.indexOf(s.sinif);
  if (sinifJs !== d.sinif) {
    sinifFark++;
    if (ornekHatalar.length < 5) ornekHatalar.push({ tur: "sınıf", metin: d.metin.slice(0, 120) });
  }
  s.skorlar.forEach((x, k) => { maksSkorFark = Math.max(maksSkorFark, Math.abs(x - d.skorlar[k])); });
}
const sure = performance.now() - t0;

const gercekci = veri.filter((d) => d.gercekci);
console.log(`Metin sayısı              : ${veri.length} (gerçekçi ${gercekci.length})`);
console.log(`Temizleme farkı           : ${temizFark}`);
console.log(`Sınıf farkı               : ${sinifFark}`);
console.log(`En büyük skor farkı       : ${maksSkorFark.toExponential(2)}`);
console.log(`Ortalama tahmin süresi    : ${(sure / veri.length).toFixed(2)} ms`);
if (ornekHatalar.length) console.log(ornekHatalar);

const ornek = tahminEt(model, "Headlights flicker on and off intermittently when driving over bumps at night.");
console.log("\nÖrnek:", ornek.sinif, ornek.ilkK.map((x) => `${x.sinif} ${x.skor.toFixed(2)}`).join(" | "));
console.log("Destekleyen terimler:", ornek.destekleyen.map((k) => `${k.terim} (+${k.katki.toFixed(3)})`).join(", "));
process.exit(temizFark || sinifFark ? 1 : 0);

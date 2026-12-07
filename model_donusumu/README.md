# Modelin JavaScript'e Dönüştürülmesi

Ödev 2'de Python (scikit-learn 1.6.1) ile eğitilen **TF-IDF + Linear SVM** modeli, sunucu gerektirmeden tarayıcıda çalışacak şekilde JavaScript'e aktarıldı.

## Neden bu yöntem?
Linear SVM'in tahmini basit bir hesaptır: `skor = TF-IDF vektörü · ağırlıklar + sabit`. Bu hesap JavaScript'te birebir yapılabilir. Böylece uygulama Netlify'da statik bir site olarak çalışır; Python sunucusu, bekleme süresi ya da maliyet yok.

## Model yapısı
| Parça | Ayar |
|---|---|
| Metin temizleme | `metin_temizle()`: küçük harf, parantez içi sistem adları, kampanya numaraları ve `XXX` maskeleri silinir |
| Kelime TF-IDF | 1–2 gram, İngilizce stop words, `sublinear_tf`, 100.000 terim |
| Karakter TF-IDF | `char_wb` 3–5 gram, `sublinear_tf`, 59.540 terim |
| Sınıflandırıcı | `LinearSVC(C=0.3, class_weight="balanced")`, 10 sınıf |

## Dosyalar
| Dosya | Görev |
|---|---|
| `disa_aktar.py` | `tfidf_svm.joblib` → `model.json` (terimler, sınıflar) + `model.bin` (idf değerleri ve ağırlıklar) |
| `test_metinleri_uret.py` | 1.613 doğrulama metni üretir, orijinal Python modelinin skorlarını kaydeder |
| `dogrula.mjs` | JavaScript modelini Python referansıyla karşılaştırır |
| `test_verisi.json` | Doğrulama metinleri ve Python skorları |

Ağırlıklar 16 bitlik tam sayılara sıkıştırıldı: `model.bin` 3,8 MB (gzip ile ~2,4 MB), `model.json` 1,9 MB (gzip ile ~0,5 MB).

## Doğrulama sonucu
Aynı metinler hem orijinal Python modeline hem JavaScript koduna verildi:

| Kontrol | Sonuç |
|---|---|
| Metin sayısı | 1.613 (113 gerçek şikayet parçası + 1.500 sentetik zor durum) |
| Temizleme sonucu farklı olan | **0** |
| Tahmin edilen sınıfı farklı olan | **0** |
| En büyük skor farkı | 0,0002 (16 bit sıkıştırmadan) |
| Ortalama tahmin süresi | < 1 ms |

Sentetik metinler bilinçli olarak zor durumlar içerir: büyük harf, noktalama, kampanya numarası (`20V123000`), `[XXX]` maskeleri, parantez içi sistem adları, bozuk Unicode karakterler (`donât`), kesme işareti, tek harfli kelimeler.

**Dikkat edilen ayrıntılar:**
- Python'da `\b` ve `\d` Unicode'a duyarlıdır, JavaScript'te değildir. Bu yüzden JavaScript'te kelime sınırları `\p{L}\p{N}_` ile açıkça yazıldı.
- `char_wb` analizöründe kısa kelimelerin (ör. `" a "`) tek kez sayılması kuralı aynen uygulandı.
- Kelime ve karakter blokları ayrı ayrı L2 normalize edilir (`ColumnTransformer` davranışı).

## Yeniden çalıştırma
```bash
python -m venv venv && source venv/bin/activate
pip install scikit-learn==1.6.1 joblib pandas
python disa_aktar.py tfidf_svm.joblib siniflar.json
python test_metinleri_uret.py tfidf_svm.joblib odev2_ariza_sistemi_nlp.ipynb
node dogrula.mjs
```

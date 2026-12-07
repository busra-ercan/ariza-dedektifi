# Arıza Dedektifi

NHTSA araç şikayetlerini kaydeden ve şikayetin hangi araç sistemine ait
olduğunu gösteren bir web uygulaması. Veriler tarayıcıdaki LocalStorage'da
saklanır; sunucu yoktur.

## Teknolojiler

- React + Vite (düz JavaScript)
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Netlify (yayın klasörü: `dist`)

## Çalıştırma

```bash
npm install
npm run dev      # geliştirme sunucusu
npm run build    # dist/ klasörüne üretim derlemesi
npm run preview  # derlemeyi yerelde önizleme
```

## Yol haritası

1. Aşama: şikayet ekleme/düzenleme/silme, filtreleme, arama, özet kartları.
2. Aşama: TF-IDF + Linear SVM modeliyle tarayıcıda sistem tahmini.

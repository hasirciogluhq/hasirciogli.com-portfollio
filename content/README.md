# İçerik

İki ayrı koleksiyon var. Her dilin kendi klasörü var; **aynı dosya adı = aynı sayfanın çevirisi**.

| Klasör | Adres | Ne için |
| --- | --- | --- |
| `content/posts/<dil>/<slug>.mdx` | `/<dil>/blog/<slug>` | Tarihli blog yazıları |
| `content/learn/<dil>/<slug>.mdx` | `/<dil>/learn/<slug>` | Kalıcı anlatım sayfaları |

Diller: `en`, `tr`, `ru`. Bir sayfa tek dilde de yayınlanabilir; diğer dilin adresi var olan dile yönlenir.
Sitemap, hreflang, RSS, `llms.txt`, sosyal medya görseli ve yapılandırılmış veri otomatik oluşur.

Arayüz metinleri `messages/<dil>.json` içindedir.

`/llms.txt` (İngilizce, genel) ve `/<dil>/llms.txt` dosyaları `src/lib/llms.ts` ile üretilir; açık kaynak proje
listesi de oradadır.

## Blog yazısı

```mdx
---
title: "Başlık"
excerpt: "120-160 karakterlik özet"
coverImage: "/kapak.webp"
publishedAt: "2026-01-15"
updatedAt: "2026-02-01" # opsiyonel
tags: [infrastructure, api]
featured: false
status: published # published | draft | archived
seoTitle: "Arama sonucu başlığı" # opsiyonel, site adını ekleme
seoDescription: "Arama sonucu açıklaması" # opsiyonel
---

İçerik buraya. Başlık sayfaya otomatik eklenir, `##` ile başla.
```

Etiketler her dilde aynı slug ile yazılır; görünen adı `messages/<dil>.json` içindeki `tags` bölümünden gelir.

## Learn sayfası

```mdx
---
title: "X nedir?"
description: "Soruyu ilk cümlede yanıtlayan 120-160 karakterlik özet"
seoTitle: "Arama sonucu başlığı" # opsiyonel
publishedAt: "2026-01-15"
updatedAt: "2026-02-01" # opsiyonel
order: 1 # listedeki sıra
keywords: [anahtar, kelime]
faq: # opsiyonel, sayfada görünür ve FAQPage verisi olur
  - question: "Soru?"
    answer: "Kısa ve net yanıt."
status: published
---
```

İç linkleri dil öneki olmadan yaz (`/blog/slug`); okurun dili otomatik eklenir.

## Yeni dil eklemek

1. `src/i18n/routing.ts` içindeki `locales`, `localeNames` ve `ogLocales` listelerine ekle.
2. `messages/<dil>.json` dosyasını oluştur ve `src/lib/blog.ts` içindeki `messages` nesnesine ekle.
3. `content/posts/<dil>` ve `content/learn/<dil>` klasörlerini doldur.

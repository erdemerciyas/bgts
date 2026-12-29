# BGTS — Business & Global Technology Solutions

> Kurumsal dijital dönüşüme liderlik eden, yüksek performanslı bir teknoloji şirketinin modern web platformu.

![Next.js](https://img.shields.io/badge/Next.js-16.1-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![React](https://img.shields.io/badge/React-19.2-61dafb?logo=react)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-38bdf8?logo=tailwindcss)
![Framer Motion](https://img.shields.io/badge/Framer%20Motion-12-purple?logo=framer)
![Vitest](https://img.shields.io/badge/Vitest-4-6e9f18?logo=vitest)
![i18n](https://img.shields.io/badge/i18n-TR%20%7C%20EN-green)

---

## İçindekiler

- [Proje Hakkında](#proje-hakkında)
- [Teknoloji Yığını](#teknoloji-yığını)
- [Özellikler](#özellikler)
- [Proje Yapısı](#proje-yapısı)
- [Kurulum](#kurulum)
- [Ortam Değişkenleri](#ortam-değişkenleri)
- [Google Entegrasyonları Kurulumu](#google-entegrasyonları-kurulumu)
- [Komutlar](#komutlar)
- [Sayfalar ve Rotalar](#sayfalar-ve-rotalar)
- [API Rotaları](#api-rotaları)
- [BGTS League](#bgts-league)
- [AI Chatbot Sistemi](#ai-chatbot-sistemi)
- [Bileşen Mimarisi](#bileşen-mimarisi)
- [İçerik Yönetimi](#içerik-yönetimi)
- [Güvenlik](#güvenlik)
- [SEO ve Performans](#seo-ve-performans)
- [Google Marka Araması ve Sitelinks](#google-marka-araması-ve-sitelinks)
- [Tasarım Sistemi](#tasarım-sistemi)
- [Deploy](#deploy)
- [Test](#test)
- [Versiyon Geçmişi](#versiyon-geçmişi)
- [Çoklu Dil Desteği (i18n)](#çoklu-dil-desteği-i18n)
- [Katkıda Bulunma](#katkıda-bulunma)

---

## Proje Hakkında

Bu proje, **BGTS** (Business & Global Technology Solutions) şirketinin kurumsal web varlığını en güncel web teknolojileriyle sunan, performans, güvenlik ve kullanıcı deneyimi odaklı bir platformdur. Next.js 16 App Router mimarisi üzerine inşa edilmiş olup; **çoklu dil desteği (Türkçe/İngilizce)**, SSR/SSG yetenekleri, Edge Runtime API'lar, rate limiting middleware, Google Analytics entegrasyonu ve AI chatbot sistemi içermektedir.

**Hedefler:**
- Kurumsal marka kimliğini güçlü biçimde yansıtmak
- Müşteri adaylarını doğru servis ve ürün sayfalarına yönlendirmek
- **8 AI/kurumsal ürün** ve 2 hizmet alanını detaylı şekilde tanıtmak
- 5 sektör çözümünü vaka çalışmalarıyla desteklemek
- Kariyer odaklı ziyaretçilere Kariyer Yolları sayfası üzerinden şeffaf bir büyüme yolu sunmak
- AI destekli chatbot ile 7/24 kurumsal danışmanlık sağlamak *(şu anda pasif)*
- Personel için gizli URL üzerinden **BGTS League** bilgi yarışması sunmak

**Canlı Site:** [https://bgts.com.tr](https://bgts.com.tr)

### Mimari Özet

```
Ziyaretçi → middleware.ts (locale routing, rate limiting)
         → [lang]/layout.tsx (Header, Footer, GA, CookieConsent, JSON-LD)
         → Sayfa bileşenleri (Server + Client Components)
         → API Routes (/api/contact, /api/league/*, /api/chat)
```

| Katman | Dosya / Klasör |
|--------|----------------|
| Routing & i18n | `middleware.ts`, `src/lib/routes.ts`, `src/lib/base-path.ts` |
| SEO | `src/lib/seo.ts`, `src/components/seo/StructuredData.tsx`, `sitemap.ts`, `robots.ts` |
| İçerik | `src/dictionaries/*.json`, `src/data/*.ts`, `src/content/` |
| UI | `src/components/layout/`, `src/components/ui/`, `src/components/home/` |

---

## Teknoloji Yığını

| Katman | Teknoloji | Versiyon |
|--------|-----------|----------|
| Framework | Next.js (App Router) | 16.4.3 |
| Dil | TypeScript | ^5 |
| UI Kütüphanesi | React | 19.2.3 |
| Stillendirme | Tailwind CSS (PostCSS) | v4 |
| Animasyon | Framer Motion | ^12 |
| İkon Seti | Lucide React | ^0.562 |
| CSS Utility | tailwind-merge + clsx | — |
| Form Validasyonu | Zod | ^4.3 |
| AI / Chatbot | Vercel AI SDK + Groq | ^3.4 / Llama 3.3 70B |
| i18n | JSON sözlük + middleware locale routing | — |
| Markdown Render | react-markdown | ^10.1 |
| E-posta | Gmail API (googleapis) | ^173 |
| Analytics | Google Analytics (GA4) | — |
| Test | Vitest + Testing Library + jsdom | ^4 |
| Linting | ESLint + eslint-config-next | ^9 |

---

## Özellikler

### Çoklu Dil (i18n)
- **Türkçe ve İngilizce** tam destek — URL tabanlı dil ayrımı (`/tr/...`, `/tr/en/...`)
- **Locale-aware URL slug'ları:** Türkçe sayfalar SEO dostu Türkçe path kullanır (`/tr/hakkimizda`), İngilizce sayfalar `/tr/en` altında İngilizce path kullanır (`/tr/en/about`)
- Merkezi route haritası (`src/lib/routes.ts`) — `localizedHref`, `switchLocalePath`, `localizedPathForLang` helper'ları
- Middleware ile locale prefix ekleme, eski `/en/...` ve `/eng/...` adreslerinden `/tr/en/...` **301 redirect**, eski `/tr/...` İngilizce slug'larından **301 redirect** ve Türkçe slug'lardan dahili route'a **rewrite**
- Dahili locale kodu `eng` (dosya sistemi `[lang]` segmenti); ziyaretçiye görünen İngilizce prefix `/tr/en`; `html lang` attribute ISO 639-1 için `en` (`dictionaryKey`, `htmlLang` helper'ları)
- JSON tabanlı sözlük sistemi (`src/dictionaries/tr.json`, `src/dictionaries/en.json`)
- Varsayılan dil: Türkçe (`tr`)

### Tasarım ve Kullanıcı Deneyimi
- **Mega Menu Navigasyon:** Hizmetler, Ürünler, Sektörler ve Bilgi Merkezi için tam genişlikte mega menüler; Bilgi Merkezi sol panelinde EBINTEC etkinlik kartı (`ResourcesMenuLeftPanel.tsx`); Analizler menüsünde sayfa yüklemesine sabit rastgele **1 öne çıkan + 3 yan analiz**, seçilen set tarihe göre yeniden eskiye sıralanır (en yeni solda/üstte; görselsiz kart meta, yazar portresi, `?article=` deep link)
- **Site İçi Arama:** 30+ öğeli arama endeksi — ürünler, sektörler, kariyer sayfaları, kurumsal sayfalar, hizmetler ve makaleler arasında zengin etiketli hızlı arama
- **Responsive Tasarım:** Mobil öncelikli yaklaşım; mobil navigasyon (accordion menü, scroll lock, backdrop overlay)
- **Hero Slider:** Ana sayfada çok slaytlı, otomatik ilerleyen, swipe destekli animasyonlu kahraman alanı
- **Framer Motion Animasyonları:** Scroll-triggered reveal, spring animasyonları, stagger efektleri
- **Glassmorphism & Gradient Efektler:** Cam efektli kart tasarımları, gradient mesh arka planlar, geometrik dekorasyonlar
- **Fotoğraflı Hero Alanları:** Kariyer, ConnectED, Öğrenme, Genç Mühendis, Kültür sayfalarında gerçek fotoğraflı hero bölümleri (gradient overlay)
- **Kolaj Tasarım:** Sürdürülebilir Değer sayfasında dağınık fotoğraf kolajı ile duygusal hikaye anlatımı

### AI Destekli Chatbot (Ayla) — *Şu anda pasif*
- Groq API üzerinde çalışan Llama 3.3 70B modeli
- "Ayla" adında BGTS kurumsal danışmanı persona'sı
- Hizmet, ürün, kariyer konularında derin bilgi tabanı
- Hızlı soru butonları (ilk açılışta)
- Gerçek zamanlı streaming yanıtlar
- Tıklanabilir Markdown linkleri ile sayfa yönlendirmeleri

### Form ve E-posta Sistemi
- **İletişim Formu:** `ContactClient.tsx` içinde Zod validasyonlu, Gmail API (OAuth 2.0) ile HTML e-posta gönderimi
- **BGTS League OTP:** Personel doğrulama kodları aynı Gmail API üzerinden `@bgts.com` adreslerine gönderilir
- GDPR onay checkbox'ı
- Hata/başarı bildirim mekanizmaları (toast feedback)
- Refresh token alma yardımcı scripti: `npm run gmail:auth`

### Çerez Onayı (Cookie Consent)
- KVKK/GDPR uyumlu çerez banner'ı (`CookieConsent.tsx`)
- Kategori bazlı tercih yönetimi: zorunlu, işlevsel, analitik, performans, reklam
- Google Analytics yalnızca analitik çerez onayı verildiğinde yüklenir
- Tercihler `localStorage` üzerinde 365 gün saklanır; banner tekrar açılabilir

### SEO ve Performans
- Her sayfa için özelleştirilmiş metadata (`title`, `description`, OpenGraph, Twitter Card)
- `sitemap.ts` ile 30+ URL'lik otomatik sitemap üretimi (hreflang desteği)
- `robots.ts` ile dinamik robots.txt üretimi (basePath desteği)
- `manifest.ts` ile PWA web app manifest (ikon, tema rengi, start_url)
- Schema.org yapılandırılmış veri (Organization, WebSite, LocalBusiness, BreadcrumbList, SoftwareApplication, Service, Article JSON-LD)
- Google Search Console doğrulama meta tag desteği
- `next/image` ile otomatik görsel optimizasyonu (AVIF/WebP, lazy loading)
- Güvenlik başlıkları (HSTS, X-Frame-Options, CSP, Permissions-Policy)
- Core Web Vitals optimizasyonu (image formats, cache headers, compression)
- Google Analytics (GA4) entegrasyonu — çerez onayına bağlı koşullu yükleme
- Canonical URL ve alternateLocale desteği

### Makaleler / Analizler
- **Analizler sayfası:** `/bilgi-merkezi/analizler` (TR) / `/resources/analyses` (EN) — kurumsal blog ve teknik analizler
- **ArticlesHero:** Koyu kurumsal hero (`analizler-hero.png` + slate gradient overlay); slider görseli (`analizler.png`) ayrı tutulur; beyaz başlık/alt metin tipografisi diğer fotoğraflı hero sayfalarıyla uyumlu
- **Görselsiz kart tasarımı:** Liste kartlarında kapak görseli yok; etiketler, vurgulu alıntı, yazar bilgisi (ünvan + Teknoloji Servisleri), renkli ayırıcı çizgi, tema renkli kenarlık, başlık, özet ve okuma süresi; liste tarihe göre yeniden eskiye sıralanır; kart grid aralığı `gap-8 md:gap-10` ile okunabilirlik için genişletildi
- **CSS subgrid:** Aynı satırdaki kartlarda renkli ayırıcı çizgiler hizalı kalır; metin kırılması `line-clamp` ve sabit yükseklik yerine esnek layout ile önlenir
- **Analizler mega menü (`AnalysesMenu`):** Sayfa yüklemesinde sabit rastgele seçim (`getStableRandomAnalysesMenuArticles`) — 1 öne çıkan + 3 yan analiz; rastgele set seçildikten sonra yeniden eskiye sıralama (en yeni öne çıkan, yan liste üstten alta); görselsiz `ArticleCardHeader` meta (etiket, alıntı, tema); menü genişliği ~1080px
- **7 analiz** — Yapay Zeka, Otomasyon, Güvenlik, Yönetişim, Altyapı; `cardTags`, `cardQuote`, `cardTheme` alanları ile kart meta verisi
- **Yazar profilleri:** `getAuthorProfile()` (`src/lib/articles.ts`) — Alper Önsoy, Erdoğan Bilici, Sinan Demirci için ünvan ve departman
- **Modal detay görünümü** (`ArticleModal.tsx`) — kapak görseli yerine `ArticleCardHeader` ile liste ile aynı header sistemi; Markdown gövde, tarih, okuma süresi, LinkedIn linki
- **URL deep linking:** `?article=<id>` query parametresi ile analiz modalı doğrudan açılabilir
- **Terminoloji:** UI metinlerinde “makale” → “analiz” (TR/EN sözlük, mobil nav, modal boş içerik mesajı)
- TR/EN ayrı veri dosyaları (`src/data/articles.tr.ts`, `src/data/articles.en.ts`)

### Başarı Hikayeleri (Case Studies)
- 20+ vaka çalışması — yazılım, altyapı, yönetilen hizmet ve eğitim kategorilerinde
- Sektörel filtreleme (Finans, Savunma, Telekom, Perakende)
- Teknoloji stack'leri ile zenginleştirilmiş proje detayları

---

## Proje Yapısı

```
bgts-web/
├── public/
│   ├── images/                 # Tüm statik görseller
│   │   ├── articles/           # Makale kapak görselleri
│   │   │   └── writer/         # Yazar portreleri (BGTS logo fallback)
│   │   ├── collage/            # Sosyal katkı kolaj görselleri
│   │   ├── contact/            # İletişim sayfası görselleri
│   │   ├── culture/            # Çalışma kültürü görselleri
│   │   ├── events/             # Etkinlik görselleri
│   │   ├── genc-muhendis/      # Genç Mühendis Programı görselleri
│   │   ├── headers/            # Sayfa hero görselleri (analizler.png slider, analizler-hero.png sayfa hero)
│   │   ├── home/               # Ana sayfa görselleri
│   │   ├── industries/         # Sektör sayfası görselleri
│   │   ├── iso/                # İzometrik illüstrasyonlar (MSP)
│   │   ├── meetsense/          # MeetSense ürün görselleri + slides/
│   │   ├── products/           # Ürün sayfası görselleri (alt klasörler)
│   │   ├── services/           # Hizmet sayfası görselleri
│   │   ├── social/             # Sosyal medya görselleri
│   │   └── logos/              # Marka ve partner logolar
│   ├── favicon.png              # Tarayıcı sekmesi ikonu
│   ├── icon.png                 # PWA / Apple Touch ikonu
│   ├── grid.svg                # Arka plan grid deseni
│
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/
│   │   │   ├── chat/           # AI chatbot endpoint (Edge Runtime)
│   │   │   ├── contact/        # İletişim formu e-posta API
│   │   │   └── league/         # BGTS League API (OTP, soru, tahmin, skor, health)
│   │   │
│   │   ├── [lang]/             # 🌐 i18n dinamik rota segmenti (tr/eng)
│   │   │   ├── about/          # Hakkımızda (+ AboutStatsSection, AboutValuesSection, AboutPartnersSection, AboutCertificationsSection, LocationsMap)
│   │   │   ├── contact/        # İletişim
│   │   │   ├── culture/        # Çalışma Kültürü
│   │   │   ├── career-paths/   # Kariyer Yolları (staj, Genç Mühendis, açık pozisyonlar)
│   │   │   ├── learning/       # Eğitim ve Gelişim
│   │   │   ├── partnerships/   # İş Ortakları
│   │   │   ├── social-contribution/ # Sürdürülebilir Değer / Yerini Al
│   │   │   ├── connected/          # ConnectED deneyim ve gelişim programı
│   │   │   │   ├── ConnectedClient.tsx # Hero, C-E-D, KPI, program akışı, gelişim hatları, SSS, LinkedIn CTA
│   │   │   │   ├── layout.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── league/             # BGTS League (personel yarışması — gizli)
│   │   │   │   ├── LeagueClient.tsx    # Ekran akışı, gaming backdrop, EA-style başlık
│   │   │   │   ├── CursorParticles.tsx # Yumuşak cursor aura (canvas)
│   │   │   │   ├── PerspectiveStage.tsx # Fare ile hafif 3D perspektif tilt
│   │   │   │   ├── league.css          # League özel tema ve animasyonlar
│   │   │   │   └── page.tsx
│   │   │   ├── meetsense-viewer/    # MeetSense Demo Görüntüleyici
│   │   │   │
│   │   │   ├── services/
│   │   │   │   ├── software-development/
│   │   │   │   └── managed-services/
│   │   │   │
│   │   │   ├── industries/
│   │   │   │   ├── banking/
│   │   │   │   ├── defense/
│   │   │   │   ├── telecommunications/
│   │   │   │   ├── retail/
│   │   │   │   └── retail-telecom/
│   │   │   │
│   │   │   ├── products/
│   │   │   │   ├── ai-hiring-assistant/
│   │   │   │   ├── cortex/
│   │   │   │   ├── cv-converter/
│   │   │   │   ├── doc2bot/
│   │   │   │   ├── docmind/
│   │   │   │   ├── hcm/
│   │   │   │   ├── meetsense/
│   │   │   │   └── praxilla/
│   │   │   │
│   │   │   ├── resources/
│   │   │   │   ├── infographics/
│   │   │   │   ├── success-stories/
│   │   │   │   └── analyses/       # Analizler sayfası (ArticlesClient, ArticlesHero, ArticleModal)
│   │   │   │
│   │   │   ├── layout.tsx      # Lang layout (Header, Footer, GA, CookieConsent)
│   │   │   ├── page.tsx        # Ana sayfa
│   │   │   ├── error.tsx       # Global hata sayfası
│   │   │   ├── not-found.tsx   # 404 sayfası (metadata)
│   │   │   └── NotFoundClient.tsx # Locale-aware 404 UI
│   │   │
│   │   ├── favicon.ico         # Favicon
│   │   ├── icon.png            # Next.js App Router favicon (otomatik)
│   │   ├── globals.css         # Tailwind v4 import + global stiller
│   │   ├── manifest.ts         # PWA web app manifest
│   │   ├── robots.ts           # Dinamik robots.txt
│   │   └── sitemap.ts          # Dinamik sitemap üretimi
│   │
│   ├── components/
│   │   ├── analytics/          # GoogleAnalytics.tsx (çerez onayına bağlı)
│   │   ├── chat/               # ChatbotWidget.tsx (pasif)
│   │   ├── cookies/            # CookieConsent.tsx
│   │   ├── home/               # HeroSlider, ServicesSection, IndustriesGrid, DeliveryModels
│   │   ├── layout/             # Header, Footer, MobileNav, GlobalBreadcrumb
│   │   │   ├── header/         # MegaMenus.tsx, ResourcesMenuLeftPanel.tsx, data.ts
│   │   │   └── search/         # SearchOverlay.tsx, data.ts
│   │   ├── resources/          # ArticleCardHeader, ArticlesHero, ArticleModal, CaseStudyCard
│   │   ├── seo/                # StructuredData.tsx
│   │   └── ui/                 # Paylaşılan UI bileşenleri
│   │       ├── AnimatedElements.tsx
│   │       ├── Breadcrumb.tsx
│   │       ├── CaseStudyCard.tsx
│   │       ├── Container.tsx
│   │       ├── ContentSection.tsx
│   │       ├── GradientMesh.tsx
│   │       ├── Hero.tsx
│   │       ├── Section.tsx
│   │       ├── Typography.tsx
│   │       └── __tests__/      # UI bileşen testleri
│   │
│   ├── content/                # İçerik veri katmanı (TypeScript objeleri)
│   │   └── home.ts
│   │
│   ├── data/
│   │   ├── articles.tr.ts    # Makaleler (Türkçe)
│   │   ├── articles.en.ts    # Makaleler (İngilizce)
│   │   ├── case-studies.tr.ts  # Vaka çalışmaları (Türkçe)
│   │   └── case-studies.en.ts  # Vaka çalışmaları (İngilizce)
│   │
│   ├── dictionaries/           # 🌐 i18n sözlük dosyaları
│   │   ├── tr.json             # Türkçe çeviriler
│   │   └── en.json             # İngilizce çeviriler
│   │
│   ├── i18n-config.ts          # Dil yapılandırması (desteklenen diller, varsayılan dil)
│   ├── get-dictionary.ts       # Sözlük yükleyici (server-only)
│   │
│   ├── lib/
│   │   ├── routes.ts           # 🌐 TR/EN URL slug haritası, redirect/rewrite helper'ları
│   │   ├── articles.ts         # Analiz yardımcıları (yazar profili, LinkedIn URL, sabit rastgele menü seçimi)
│   │   ├── seo.ts              # Canonical + hreflang helper'ları (locale-aware slug)
│   │   ├── email.ts            # Gmail API OAuth 2.0 e-posta gönderimi
│   │   ├── cookie-consent.ts   # Çerez tercih yönetimi (localStorage)
│   │   ├── league/             # BGTS League (OTP, session, skor, storage, demo)
│   │   └── utils.ts            # cn() class merge yardımcısı
│   │
│   ├── middleware.ts            # Locale prefix, TR slug rewrite/redirect + API rate limiting
│   └── test/
│       └── setup.ts            # Vitest test setup
│
├── scripts/
│   └── gmail-get-refresh-token.mjs # Gmail OAuth refresh token alma
│
├── PLESK_DEPLOY.md             # Plesk Node.js production deploy rehberi
├── PLESK_ENV.md                # Plesk ortam değişkenleri checklist
├── FRONTEND_STANDARDS.md       # Tasarım sistemi dokümantasyonu
├── next.config.ts              # Next.js yapılandırması (güvenlik başlıkları, CSP)
├── tsconfig.json               # TypeScript yapılandırması
├── postcss.config.mjs          # PostCSS + Tailwind v4
├── eslint.config.mjs           # ESLint yapılandırması
├── vitest.config.ts            # Vitest test yapılandırması
├── .env.example                # Ortam değişkenleri şablonu
└── package.json
```

---

## Kurulum

### Ön Gereksinimler

- **Node.js** 24 veya üzeri
- **npm** (veya yarn / pnpm)

### Adım Adım

**1. Repoyu klonlayın:**
```bash
git clone https://github.com/erdemerciyas/bgts.git
cd bgts-web
```

**2. Bağımlılıkları yükleyin:**
```bash
npm install
```

**3. Ortam değişkenlerini ayarlayın:**
```bash
cp .env.example .env.local
# .env.local dosyasını düzenleyin (aşağıya bakın)
```

**4. Geliştirme sunucusunu başlatın:**
```bash
npm run dev
```
Tarayıcınızda [http://localhost:3000](http://localhost:3000) adresine gidin.

**5. Production build:**
```bash
npm run build
npm start
```

---

## Ortam Değişkenleri

`.env.local` dosyası oluşturun ve aşağıdaki değerleri doldurun:

```env
# AI Chatbot - Groq API
# Ücretsiz API key için: https://console.groq.com
GROQ_API_KEY=your_groq_api_key_here

# Gmail API - İletişim Formu
# Google Cloud Console > APIs & Services > Credentials > OAuth 2.0 Client ID
# Gmail API etkinleştirilmeli ve refresh token alınmalıdır.
# Refresh token almak için: npm run gmail:auth
GMAIL_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GMAIL_CLIENT_SECRET=your_google_client_secret
GMAIL_REFRESH_TOKEN=your_gmail_refresh_token
GMAIL_USER=bgtsweb@gmail.com

# Form mesajlarının iletileceği adres (GMAIL_USER üzerinden gönderilir)
CONTACT_EMAIL=info@bgts.com

# Google Analytics
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX

# Google Search Console (site canlı olduktan sonra)
NEXT_PUBLIC_GSC_VERIFICATION=

# Canonical site URL — production'da birincil domain ile eşleşmeli
# Canlı site: https://bgts.com.tr
NEXT_PUBLIC_SITE_URL=https://bgts.com.tr

# BGTS League (personel yarışması)
LEAGUE_SECRET=change-me-to-a-long-random-string
STAFF_EMAIL_DOMAIN=bgts.com
# Demo: tahmin güncellenince skor/cevap hemen hesaplanır (varsayılan: true)
LEAGUE_DEMO=true
```

> **Not:** `.env.local` dosyası `.gitignore` kapsamındadır ve asla commit edilmemelidir.

---

## Google Entegrasyonları Kurulumu

GA4, Search Console ve Gmail API (iletişim formu) kurulumu için adım adım rehber. **Gmail şifrenizi repoya veya sohbete yazmayın** — yalnızca OAuth client ID/secret ve refresh token kullanılır.

### E-posta akışı

| Rol | Değişken | Adres |
|-----|----------|-------|
| Gönderici (sistem) | `GMAIL_USER` | `bgtsweb@gmail.com` |
| Alıcı (form mesajları) | `CONTACT_EMAIL` | `info@bgts.com` |

İletişim formu gönderildiğinde mail **bgtsweb@gmail.com** hesabı üzerinden Gmail API ile gönderilir; **info@bgts.com** adresine iletilir. Yanıtlamak için `Reply-To` alanı formu dolduran kişinin e-postasına ayarlanır.

### 1. Google Cloud projesi (Gmail API)

1. [Google Cloud Console](https://console.cloud.google.com) → yeni Gmail hesabınızla giriş yapın
2. **New Project** → proje adı: `bgts-web`
3. **APIs & Services → Library** → **Gmail API** → **Enable**
4. **APIs & Services → OAuth consent screen**
   - User Type: **External**
   - App name: `BGTS Web`
   - User support email: Gmail adresiniz
   - Scopes: `https://www.googleapis.com/auth/gmail.send` ekleyin
   - **Test users:** gönderici Gmail adresinizi ekleyin (Testing modunda zorunlu)
5. **APIs & Services → Credentials → Create Credentials → OAuth client ID**
   - Type: **Web application**
   - Authorized redirect URIs: `http://localhost:3001/oauth2callback`

`.env.local` dosyasına ekleyin:

```env
GMAIL_CLIENT_ID=xxx.apps.googleusercontent.com
GMAIL_CLIENT_SECRET=xxx
GMAIL_USER=bgtsweb@gmail.com
CONTACT_EMAIL=info@bgts.com
```

### 2. Gmail refresh token alma

```bash
npm run gmail:auth
```

1. Terminalde görünen URL'yi tarayıcıda açın
2. Google hesabınızla giriş yapıp izin verin
3. Terminaldeki `GMAIL_REFRESH_TOKEN=...` değerini `.env.local` dosyasına ekleyin
4. `npm run dev` ile siteyi açın → İletişim formunu test edin

> **Not:** OAuth uygulaması "Testing" modundayken yalnızca test users listesindeki hesaplar mail gönderebilir. Production'da daha geniş kullanım için Google OAuth doğrulama süreci gerekebilir.

### 3. Google Analytics 4 (GA4)

1. [Google Analytics](https://analytics.google.com) → Admin (⚙) → **Create → Property**
   - Property name: `BGTS Web`
   - Time zone: `(GMT+03:00) Istanbul`
   - Currency: TRY
2. **Data stream → Web**
   - Website URL: `https://bgts.com.tr`
   - Stream name: `BGTS Production`
3. **Measurement ID** kopyalayın (`G-XXXXXXXXXX`)

`.env.local` dosyasına ekleyin:

```env
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

**Local test:** Siteyi açın → çerez banner'ında analitik çerezleri kabul edin → GA4 → Reports → Realtime'da ziyaretinizi görün. Sayfa geçişleri `GoogleAnalyticsPageView` bileşeni ile otomatik kaydedilir.

### 4. Google Search Console (site canlı olduktan sonra)

Site production'a deploy edildikten sonra:

1. [Google Search Console](https://search.google.com/search-console) → **Add property**
2. **URL prefix:** `https://bgts.com.tr`
3. Doğrulama yöntemi: **HTML tag**
4. Google'ın verdiği `content="..."` değerini (tırnak içindeki kod) kopyalayın
5. Deploy ortamına ekleyin:

```env
NEXT_PUBLIC_GSC_VERIFICATION=abc123xyz...
```

6. Redeploy sonrası Search Console'da **Verify** tıklayın
7. **Sitemaps → Submit:** `https://bgts.com.tr/sitemap.xml`

Doğrulama meta tag'i `generateMetadata()` üzerinden env'den okunur; env boşken tag render edilmez.

### Production env checklist

| Değişken | Zorunlu |
|----------|---------|
| `NEXT_PUBLIC_SITE_URL` | Evet (`https://bgts.com.tr`) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Evet |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Site canlı olunca |
| `GMAIL_CLIENT_ID` | Evet (iletişim formu) |
| `GMAIL_CLIENT_SECRET` | Evet |
| `GMAIL_REFRESH_TOKEN` | Evet |
| `GMAIL_USER` | Evet |
| `CONTACT_EMAIL` | Evet |

Plesk'te `NEXT_PUBLIC_*` değişkenleri **build öncesi** ayarlanmalıdır.

---

## Komutlar

| Komut | Açıklama |
|-------|----------|
| `npm run dev` | Geliştirme sunucusu (hot reload) |
| `npm run build` | Production build oluştur |
| `npm start` | Production sunucusunu başlat |
| `npm run lint` | ESLint ile kod analizi |
| `npm run test` | Vitest ile testleri çalıştır |
| `npm run test:ui` | Vitest UI ile tarayıcıda test izle |
| `npm run test:coverage` | Coverage raporu oluştur |
| `npm run gmail:auth` | Gmail OAuth refresh token al (yerel OAuth akışı) |

---

## Sayfalar ve Rotalar

> **Not:** Dosya sistemi İngilizce klasör adları kullanır (`about`, `services/...`). Ziyaretçiye görünen URL'ler dil bazlıdır. Türkçe canonical path'ler aşağıdaki gibidir; İngilizce karşılıkları `/tr/en/about`, `/tr/en/services/...` formatındadır.
>
> Locale prefix yoksa middleware otomatik olarak `/tr/...` ekler. Eski `/en/...` ve `/eng/...` adresleri kalıcı olarak `/tr/en/...` formatına yönlendirilir. Eski İngilizce Türkçe slug'lar (`/tr/about` gibi) kalıcı olarak yeni Türkçe URL'lere yönlendirilir. Kaldırılan sayfalar (`/hr`, `/genc-muhendis-programi`, `/yetenek-gelisim-modeli`, `/services/devops`) ilgili hedef sayfaya kalıcı yönlendirilir.

### URL Eşleme Özeti (TR canonical)

| Dahili route | Türkçe URL |
|---|---|
| `/about` | `/hakkimizda` |
| `/contact` | `/iletisim` |
| `/services` | `/hizmetler` |
| `/industries` | `/sektorler` |
| `/resources` | `/bilgi-merkezi` |
| `/social-contribution` | `/yerini-al` |
| `/services/software-development` | `/hizmetler/yazilim-muhendisligi` |
| `/services/managed-services` | `/hizmetler/veri-merkezi-platform-ve-uygulama-yonetimi` |
| `/services/managed-desktop-services` | `/hizmetler/yonetilen-masaustu-hizmetleri` |
| `/industries/banking` | `/sektorler/bankacilik-finans` |
| `/industries/defense` | `/sektorler/savunma-sanayi` |
| `/industries/telecommunications` | `/sektorler/telekom` |
| `/industries/retail` | `/sektorler/perakende-e-ticaret` |
| `/industries/retail-telecom` | `/sektorler/diger-sektorler` |
| `/products/hcm` | `/urunler/hcm` |
| `/products/praxilla` | `/urunler/praxilla` |
| `/products/cortex` | `/urunler/cortex` |
| `/products/meetsense` | `/urunler/meetsense` |
| `/products/doc2bot` | `/urunler/doc2bot` |
| `/products/docmind` | `/urunler/docmind` |
| `/products/ai-hiring-assistant` | `/urunler/yapay-zeka-ise-alim-asistani` |
| `/products/cv-converter` | `/urunler/cv-donusturucu` |
| `/connected` | `/connected` |
| `/league` | `/league` (gizli personel yarışması; nav/sitemap'te yok; eski `/lig` → `/league` 301) |
| `/career-paths` | `/kariyer-yollari` |
| `/culture` | `/calisma-kulturu` |
| `/learning` | `/egitim-ve-gelisim` |
| `/partnerships` | `/is-ortaklari` |
| `/resources/success-stories` | `/basari-hikayeleri` |
| `/resources/infographics` | `/infografikler` |
| `/resources/analyses` | `/bilgi-merkezi/analizler` |
| `/meetsense-viewer` | `/meetsense-goruntuleyici` |

Yeni link üretirken dahili path kullanın; helper otomatik locale slug'ına çevirir:

```tsx
import { localizedHref, localizedPathForLang } from '@/lib/routes'

// Server / client — lang biliniyorsa
localizedHref('tr', '/about')           // → /tr/hakkimizda
localizedPathForLang(lang, '/contact')  // → /tr/iletisim veya /tr/en/contact
```

### Kurumsal Sayfalar

| TR URL | EN URL | Sayfa |
|--------|--------|-------|
| `/tr/hakkimizda` | `/tr/en/about` | Hakkımızda |
| `/tr/iletisim` | `/tr/en/contact` | İletişim |
| `/tr/is-ortaklari` | `/tr/en/partnerships` | İş Ortakları |
| `/tr/yerini-al` | `/tr/en/social-contribution` | Sürdürülebilir Değer / Yerini Al |

### Hizmetler (2 Adet)

| TR URL | EN URL | Sayfa |
|--------|--------|-------|
| `/tr/hizmetler/yazilim-muhendisligi` | `/tr/en/services/software-development` | Yazılım Geliştirme |
| `/tr/hizmetler/veri-merkezi-platform-ve-uygulama-yonetimi` | `/tr/en/services/managed-services` | Yönetilen Hizmetler (MSP) |

> **Not:** Eski DevOps/SRE sayfası (`/services/devops`) kaldırıldı; kalıcı olarak Yönetilen Hizmetler sayfasına yönlendirilir.

### Sektörler

| TR URL | EN URL | Sayfa |
|--------|--------|-------|
| `/tr/sektorler/bankacilik-finans` | `/tr/en/industries/banking` | Bankacılık & Finans |
| `/tr/sektorler/savunma-sanayi` | `/tr/en/industries/defense` | Savunma Sanayi |
| `/tr/sektorler/telekom` | `/tr/en/industries/telecommunications` | Telekomünikasyon |
| `/tr/sektorler/perakende-e-ticaret` | `/tr/en/industries/retail` | Perakende & E-Ticaret |
| `/tr/sektorler/diger-sektorler` | `/tr/en/industries/retail-telecom` | Perakende & Telekom |

### Ürünler (8 Adet)

> **Not:** Ürünler katalog sayfası (`/urunler`) kaldırılmıştır; `/urunler` adresi `/urunler/hcm` sayfasına yönlendirilmektedir.

| TR URL | EN URL | Ürün |
|--------|--------|------|
| `/tr/urunler/yapay-zeka-ise-alim-asistani` | `/tr/en/products/ai-hiring-assistant` | AI Hiring Assistant |
| `/tr/urunler/cortex` | `/tr/en/products/cortex` | Cortex |
| `/tr/urunler/cv-donusturucu` | `/tr/en/products/cv-converter` | CV Converter |
| `/tr/urunler/doc2bot` | `/tr/en/products/doc2bot` | Doc2Bot |
| `/tr/urunler/docmind` | `/tr/en/products/docmind` | DocMind |
| `/tr/urunler/hcm` | `/tr/en/products/hcm` | HCM Platform |
| `/tr/urunler/meetsense` | `/tr/en/products/meetsense` | MeetSense |
| `/tr/urunler/praxilla` | `/tr/en/products/praxilla` | Praxilla |

### Kariyer

| TR URL | EN URL | Sayfa |
|--------|--------|-------|
| `/tr/kariyer-yollari` | `/tr/en/career-paths` | Kariyer Yolları (staj, Genç Mühendis, açık pozisyonlar) |
| `/tr/connected` | `/tr/en/connected` | ConnectED — seçmeden yerleştirmeye deneyim ve gelişim programı |
| `/tr/calisma-kulturu` | `/tr/en/culture` | Çalışma Kültürü |
| `/tr/egitim-ve-gelisim` | `/tr/en/learning` | Eğitim ve Gelişim |
| `/tr/yerini-al` | `/tr/en/social-contribution` | Sürdürülebilir Değer / Yerini Al |

> **Not:** Eski `/hr`, `/genc-muhendis-programi` ve `/yetenek-gelisim-modeli` sayfaları kaldırıldı; kalıcı olarak Kariyer Yolları sayfasına yönlendirilir.

### Kaynaklar

| TR URL | EN URL | Sayfa |
|--------|--------|-------|
| `/tr/basari-hikayeleri` | `/tr/en/resources/success-stories` | Başarı Hikayeleri |
| `/tr/infografikler` | `/tr/en/resources/infographics` | İnfografikler |
| `/tr/bilgi-merkezi/analizler` | `/tr/en/resources/analyses` | Analizler |

### Diğer

| TR URL | EN URL | Sayfa |
|--------|--------|-------|
| `/tr/meetsense-goruntuleyici` | `/tr/en/meetsense-viewer` | MeetSense Demo Görüntüleyici |
| `/tr/league` | `/tr/en/league` | BGTS League (personel; `noindex`, nav yok) |

---

## API Rotaları

Tüm API endpoint'leri **rate limiting middleware** tarafından korunmaktadır.

### `POST /api/chat`
AI chatbot konuşma endpoint'i. Edge Runtime üzerinde çalışır.

- **Rate Limit:** 10 istek/dakika (IP bazlı)

**Request Body:**
```json
{
  "messages": [
    { "role": "user", "content": "Hizmetleriniz neler?" }
  ]
}
```

**Response:** Vercel AI SDK data stream formatı (streaming)

**Model:** Groq — `llama-3.3-70b-versatile`

---

### `POST /api/contact`
İletişim formu e-posta gönderimi.

- **Rate Limit:** 5 istek/dakika (IP bazlı)

**Request Body (JSON):**
```json
{
  "name": "Ad Soyad",
  "email": "ornek@email.com",
  "company": "Şirket Adı",
  "phone": "0500 000 00 00",
  "message": "Mesaj metni",
  "consent": true
}
```

**Zorunlu alanlar:** `name`, `email`, `message`, `consent`

---

### BGTS League API

Personel bilgi yarışması endpoint'leri. Nav/sitemap'te yer almaz; erişim gizli URL ile sağlanır.

| Method | Path | Açıklama | Rate limit |
|--------|------|----------|------------|
| `POST` | `/api/league/send-code` | `@bgts.com` e-postaya 6 haneli OTP gönderir | 5/dk |
| `POST` | `/api/league/verify` | OTP doğrular, session cookie yazar | 10/dk |
| `GET` | `/api/league/question` | Aktif soru + sezon meta (cevap yok) | — |
| `POST` | `/api/league/submit` | Tahmin kaydı; demo modunda skor döner | 10/dk |
| `GET` | `/api/league/reveal` | `revealAt` sonrası (veya demo) doğru cevap + skor | — |
| `GET` | `/api/league/health` | Ortam değişkenlerinin yüklü olup olmadığını kontrol eder (değerleri göstermez) | — |

**Send-code body:** `{ "name": "Ad Soyad", "email": "ad.soyad@bgts.com" }`  
**Verify body:** `{ "email": "ad.soyad@bgts.com", "code": "123456" }`  
**Submit body:** `{ "questionId": "2026-07-w1", "guess": 1396 }`

---

## BGTS League

Personel için dahili bilgi yarışması (Phase 1 — veritabanı yok).

- **URL:** `/tr/league` ve `/tr/en/league` (nav, footer, arama ve sitemap'te **yok**; `noindex`)
- **Legacy redirect:** Eski `/tr/lig` ve `/tr/en/lig` adresleri kalıcı olarak `/league` rotasına yönlendirilir (`src/lib/routes.ts`)
- **Erişim:** Yalnızca `@bgts.com` e-posta + Gmail OTP doğrulama
- **Akış:** İK duyurusu → kayıt → OTP → haftalık tahmin → sonuç/skor → lig tablosu
- **Kalıcılık:** OTP/session imzalı httpOnly cookie; tahminler `localStorage`
- **Demo:** `LEAGUE_DEMO=true` iken tahmin güncellenince skor ve doğru cevap hemen hesaplanır
- **UI / tema:** Açık kurumsal-gaming atmosferi — pastel mavi zemin, frosted glass header, Chakra Petch display font
- **Animasyonlar:** EA Sports tarzı `BGTS LİG` başlık girişi (Framer Motion); kartlarda HUD köşe bracket'leri ve spring hover
- **3D deneme:** `PerspectiveStage` ile fareye bağlı hafif perspektif tilt; altta perspektif grid zemin (`league-grid-fx`)
- **Cursor efekti:** `CursorParticles` — yoğun parçacık yerine yumuşak aurora izi, hafif bokeh ve tıklamada soft ripple (canvas)
- **OTP e-posta:** Kurumsal beyaz kart şablonu (`src/lib/league/otp-email.ts`); konu: `BGTS LİG — Doğrulama Kodu`
- **Config:** `src/data/league/season-2026.ts` (sorular, ödüller, skor kuralları)
- **Chrome:** `/league` rotalarında site Header/Footer gizlenir (`SiteChrome` + middleware `x-pathname`)
- **Erişilebilirlik:** `prefers-reduced-motion` açıkken 3D tilt, cursor aura ve arka plan animasyonları devre dışı

---

## AI Chatbot Sistemi

> **Not:** Chatbot sistemi şu anda pasif durumdadır. Altyapı hazır olup, `layout.tsx` dosyasından aktifleştirilebilir.

### Mimari

```
Kullanıcı (ChatbotWidget.tsx)
    ↓ useChat() hook (Vercel AI SDK)
POST /api/chat (Edge Runtime)
    ↓ streamText() (Vercel AI SDK)
Groq API (llama-3.3-70b-versatile)
    ↓ data stream
ChatbotWidget.tsx (gerçek zamanlı render)
```

### Persona: Ayla

Chatbot, "Ayla" adında bir BGTS kurumsal danışmanı kimliğiyle yapılandırılmıştır. Sistem prompt'u şu bilgi alanlarını kapsar:

- Tüm hizmetler (Yazılım Geliştirme, MSP) ve teknik detayları
- Tüm ürünler (8 AI/kurumsal ürün) ve kullanım senaryoları
- Sektör çözümleri (Bankacılık, Savunma, Telekom, Perakende)
- Kariyer yolları, ConnectED programı, Genç Mühendis Programı, şirket kültürü
- İletişim yönlendirmeleri ve fiyatlandırma politikası

### Özellikler

| Özellik | Açıklama |
|---------|----------|
| Streaming | Yanıtlar karakter karakter gerçek zamanlı akıyor |
| Markdown | Kalın yazı, liste, tıklanabilir linkler destekleniyor |
| Hızlı Sorular | İlk açılışta 4 hazır soru butonu |
| Dil | Türkçe varsayılan; kullanıcı dili algılama |
| Yönlendirme | Ürün/hizmet adlarında otomatik sayfa linkleri |
| Persona | Robotik değil, insan gibi iletişim tarzı |

---

## Bileşen Mimarisi

### Layout Bileşenleri
- **Header:** Sticky header, logo, navigasyon linkleri, mega menü trigger'ları, arama ve LinkedIn ikonları
- **MegaMenus:** 4 farklı mega menü (Hizmetler, Ürünler, Sektörler, Bilgi Merkezi) — ikon, açıklama ve alt başlıklar
- **ResourcesMenuLeftPanel:** Bilgi Merkezi mega menüsü sol paneli — EBINTEC etkinlik kartı
- **MegaMenus (`AnalysesMenu`):** Sayfa yüklemesine sabit rastgele 1 öne çıkan + 3 yan analiz; görselsiz kart meta, yazar portresi ve `?article=` deep link
- **MobileNav:** Tam ekran mobil navigasyon, accordion alt menüler, scroll lock
- **Footer:** Ofis bilgileri, sosyal medya, hızlı bağlantılar
- **GlobalBreadcrumb:** Otomatik breadcrumb navigasyonu; rota slug'ları `breadcrumb` sözlük anahtarından locale'e göre etiketlenir
- **CookieConsent:** KVKK/GDPR uyumlu çerez banner'ı; kategori bazlı tercih yönetimi ve GA koşullu yükleme

### Ana Sayfa Bileşenleri
- **HeroSlider:** Çoklu slayt, otomatik ilerleme, swipe desteği, animasyonlu geçişler
- **ServicesSection:** Hizmet kartları grid'i
- **IndustriesGrid:** Sektör çözümleri grid'i
- **DeliveryModels:** İş modeli sunumu

### Kaynak / Analiz Bileşenleri
- **ArticleCardHeader:** Paylaşımlı kart/modal/mega menü üst bölümü — etiketler, vurgulu alıntı, yazar bilgisi, tema renkli ayırıcı (`CARD_THEMES`, `articleTypography`)
- **ArticlesHero:** Analizler sayfası hero — `analizler-hero.png` arka plan, koyu slate gradient overlay, beyaz başlık tipografisi
- **ArticleModal:** Portal tabanlı analiz detay modalı — `ArticleCardHeader` + başlık/meta + Markdown gövde; ESC, focus trap
- **CaseStudyCard:** Başarı hikayesi kart bileşeni

### UI Bileşen Kütüphanesi (`components/ui/`)
- **Section:** Tutarlı dikey boşluk sağlayan sarmalayıcı
- **Container:** Yatay hizalama (max-width + padding)
- **Typography:** `Heading` ve `Text` bileşenleri (standart h1-h6 ve p yerine)
- **Hero:** Sayfa hero alanı (fotoğraflı / gradientli varyantlar)
- **AnimatedElements:** Framer Motion ile scroll-triggered animasyon sarmalayıcıları
- **GradientMesh:** Animasyonlu gradient arka plan dekorasyonu
- **ContentSection:** İçerik bölümü şablonu
- **CaseStudyCard:** Vaka çalışması kart bileşeni

### Arama Sistemi
- **SearchOverlay:** Tam ekran arama overlay'i
- **data.ts:** 27+ öğeli arama endeksi (ürünler, sektörler, kariyer, hizmetler, kurumsal sayfalar)

---

## İçerik Yönetimi

Proje, içerik verilerini TypeScript objeleri olarak yönetir (headless CMS kullanılmamaktadır):

| Dosya | İçerik |
|-------|--------|
| `src/content/home.ts` | Ana sayfa tüm bölüm verileri |
| `src/dictionaries/*.json` | Hizmet, ürün ve kurumsal sayfa içerikleri (TR/EN) |
| `src/lib/articles.ts` | Analiz yardımcıları — yazar profili, LinkedIn URL, `getStableRandomAnalysesMenuArticles` (sayfa yüklemesine sabit rastgele menü seçimi + yeniden eskiye sıralama) |
| `src/data/articles.tr.ts` | Analizler — Türkçe (kart meta, özet, body, tema) |
| `src/data/articles.en.ts` | Analizler — İngilizce |
| `src/data/case-studies.tr.ts` | 20+ vaka çalışması — Türkçe (başlık, gereksinim, çözüm, teknolojiler) |
| `src/data/case-studies.en.ts` | 20+ vaka çalışması — İngilizce |
| `src/dictionaries/tr.json` | Tüm UI metinleri — Türkçe sözlük |
| `src/dictionaries/en.json` | Tüm UI metinleri — İngilizce sözlük |
| `src/components/layout/header/data.ts` | Mega menü navigasyon verileri |
| `src/components/layout/search/data.ts` | Arama endeksi verileri |

---

## Güvenlik

### HTTP Güvenlik Başlıkları (`next.config.ts`)
- **Strict-Transport-Security (HSTS):** 2 yıl, includeSubDomains, preload
- **X-Frame-Options:** SAMEORIGIN (clickjacking koruması)
- **X-Content-Type-Options:** nosniff (MIME sniffing koruması)
- **Referrer-Policy:** origin-when-cross-origin
- **Content-Security-Policy:** Detaylı kaynak kısıtlamaları (script, style, img, font, connect, frame)
- **Permissions-Policy:** Kamera, mikrofon, konum erişimi devre dışı
- **X-DNS-Prefetch-Control:** Açık (performans)

### Middleware (`middleware.ts`)

**i18n Locale Routing:**
- Locale prefix yoksa varsayılan dile (`tr`) yönlendirme
- `/tr/` altında Türkçe slug → dahili route **rewrite**; eski İngilizce slug → Türkçe URL **301 redirect**
- Kaldırılan sayfalar (`OBSOLETE_INTERNAL_REDIRECTS`) hedef sayfaya kalıcı yönlendirilir
- Statik dosyalar ve API rotaları için locale redirect atlanır

**API Rate Limiting:**
- IP bazlı istek sınırlama (in-memory Map)
- `/api/chat`: 10 istek/dakika
- `/api/contact`: 5 istek/dakika
- Otomatik bellek temizleme (60 saniyede bir expired entry silimi)
- 429 Too Many Requests yanıtı (Türkçe hata mesajı)

### Form Güvenliği
- Zod schema validasyonu (sunucu tarafı)
- GDPR onay kontrolü

### Çerez Güvenliği
- Analitik scriptler yalnızca kullanıcı onayı sonrası yüklenir
- Çerez tercihleri tarayıcı `localStorage`'ında saklanır (365 gün)

---

## SEO ve Performans

### Metadata Stratejisi
- Her sayfa için **dinamik `generateMetadata`** ile locale-aware metadata üretimi
- TR/EN dile göre `title`, `description`, `keywords` otomatik değişir
- OpenGraph (`url`, `locale`) ve Twitter Card meta tag'leri locale ile eşlenir
- **Canonical URL'ler locale-aware:** Her sayfa kendi diline ait canonical üretir (`/tr/hakkimizda`, `/tr/en/about`)
- Tüm metadata mantığı `src/lib/seo.ts` + `src/lib/routes.ts` üzerinden locale slug eşlemesi yapılır
- `NEXT_PUBLIC_SITE_URL` production'da birincil domain ile eşleşmeli (`https://bgts.com.tr`)

### hreflang ve Çoklu Dil SEO
- Her sayfada otomatik `<link rel="alternate" hreflang="tr">`, `hreflang="en">`, `hreflang="x-default">` etiketleri
- Next.js `Metadata.alternates.languages` API'si üzerinden üretim
- Google'a iki dilli içerik açıkça bildirilir → duplicate content riski azaltılır

### Yapılandırılmış Veri (JSON-LD)

Tüm schema bileşenleri `src/components/seo/StructuredData.tsx` içinde tanımlıdır.

| Schema | Durum | Nerede kullanılır |
|--------|-------|-------------------|
| `Organization` | ✅ Aktif | Root layout — şirket bilgileri, logo, iletişim, `sameAs` (LinkedIn) |
| `WebSite` | ✅ Aktif | Root layout — site adı, URL, dil bilgisi |
| `LocalBusiness` | ✅ Aktif | Root layout — ofis adresi, telefon, çalışma saatleri, `sameAs` (LinkedIn, Twitter) |
| `BreadcrumbList` | ✅ Aktif | Ana sayfa + `Breadcrumb.tsx` bileşeni |
| `SoftwareApplication` | ✅ Aktif | Ürün sayfaları (Cortex, HCM, Praxilla, MeetSense vb.) |
| `Service` | ✅ Aktif | Hizmet sayfaları |
| `Article` | ✅ Aktif | Analizler sayfası |
| `SiteNavigationElement` | ❌ Yok | — |
| `FAQPage` | ❌ Yok | — |
| `HowTo` | ❌ Yok | — |
| `VideoObject` | ❌ Yok | — |

**Global schema enjeksiyonu** (`src/app/[lang]/layout.tsx`):

```tsx
<OrganizationStructuredData locale={lang} />
<LocalBusinessStructuredData />
<WebSiteStructuredData locale={lang} />
```

### Sitemap ve robots.txt
- `src/app/sitemap.ts` — 30+ dahili route × 2 locale; `alternates.languages` ile hreflang eşleşmesi
- `src/app/robots.ts` — dinamik robots.txt; `/api/` disallow; sitemap URL referansı
- `src/app/manifest.ts` — PWA web app manifest
- **Sitemap'te olmayan:** `/league` (`noindex`, gizli personel sayfası)

### Google Search Console
- `NEXT_PUBLIC_GSC_VERIFICATION` env ile HTML tag doğrulama desteği
- Site canlı olduktan sonra sitemap gönderimi: `https://bgts.com.tr/sitemap.xml`
- Hem `bgts.com` hem `bgts.com.tr` kullanılıyorsa her iki property doğrulanmalı; birincil domain 301 ile birleştirilmeli

### Görsel Optimizasyonu
- `next/image` ile otomatik AVIF/WebP dönüşümü ve lazy loading
- Responsive srcset üretimi
- Uzak görseller için whitelist (`next.config.ts` remote patterns)

### Performans
- Güvenlik başlıkları (HSTS, CSP, X-Frame-Options) — `next.config.ts`
- Google Analytics (GA4) yalnızca analitik çerez onayı sonrası yüklenir
- Core Web Vitals odaklı görsel format ve cache stratejisi

---

## Google Marka Araması ve Sitelinks

Google'da marka adıyla arama yapıldığında (ör. `bgts`) sonuçların **tek ana blok altında sitelinks** (Hizmetler, Sektörler, Ürünler vb.) ile görünmesi — BilgeAdam Akademi örneğindeki gibi — tamamen Google algoritmasına bağlıdır. Kod veya schema ile doğrudan zorlanamaz; ancak aşağıdaki sinyaller sitelinks oluşumunu destekler.

### Mevcut durum

| Güçlü yön | Eksik / iyileştirilebilir |
|-----------|---------------------------|
| Organization + WebSite + LocalBusiness schema | `SiteNavigationElement` schema yok |
| Dinamik sitemap + hreflang | Üst menüde 4 ana bölüm `href="#"` (crawl edilemez) |
| Canonical + OpenGraph her sayfada | `Organization.sameAs` yalnızca LinkedIn |
| İç linkleme (footer, mega menü, arama) | `@id` ile schema graph bağlantısı yok |
| GSC doğrulama hook'u | `bgts.com` vs `bgts.com.tr` domain tutarlılığı |

### Önerilen iyileştirme yol haritası

1. **Domain birleştirme** — `NEXT_PUBLIC_SITE_URL=https://bgts.com.tr`; ikincil domain'den 301 yönlendirme
2. **Menü URL'leri** — Hizmetler, Sektörler, Ürünler, Bilgi Merkezi için gerçek landing URL'leri (`/hizmetler`, `/sektorler` vb.)
3. **`SiteNavigationElement` JSON-LD** — Ana menü + footer linklerini schema olarak tanımlama
4. **`Organization` zenginleştirme** — `ImageObject` logo, genişletilmiş `sameAs`, `@id` graph
5. **Ana sayfa marka optimizasyonu** — Title/description'da BGTS markası net vurgulanmalı
6. **GSC izleme** — "bgts" sorgusu için hangi sayfaların tıklandığını takip; istenmeyen sitelink varsa "Demote" kullanılabilir (ekleme aracı yoktur)

> Sitelinks sonuçları haftalar–aylar içinde değişebilir. Teknik düzenleme sonrası anında görünmez.

---

## Deploy

### Vercel

Bu proje Vercel üzerinde sorunsuz çalışacak şekilde yapılandırılmıştır.

**Otomatik deploy adımları:**

1. [Vercel](https://vercel.com) → GitHub repo bağlantısı (`erdemerciyas/bgts`)
2. Framework: **Next.js** (otomatik algılanır)
3. **Environment Variables** ekleyin (bkz. [Ortam Değişkenleri](#ortam-değişkenleri))
4. Deploy

| Değişken | Açıklama |
|----------|----------|
| `NEXT_PUBLIC_SITE_URL` | `https://bgts.com.tr` |
| `GROQ_API_KEY` | Groq AI API key (chatbot için) |
| `GMAIL_CLIENT_ID` | Google OAuth 2.0 Client ID |
| `GMAIL_CLIENT_SECRET` | Google OAuth 2.0 Client Secret |
| `GMAIL_REFRESH_TOKEN` | Gmail API refresh token |
| `GMAIL_USER` | Sistem gönderici Gmail adresi |
| `CONTACT_EMAIL` | Form mesajlarının iletileceği adres |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Google Analytics Measurement ID |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Google Search Console doğrulama kodu |
| `LEAGUE_SECRET` | BGTS League cookie imza anahtarı (min 16 karakter) |

**Vercel CLI:**

```bash
npm i -g vercel
vercel
```

### Plesk (Production)

Canlı site Plesk üzerinde Node.js ile çalıştırılmaktadır. Detaylı adımlar için:

- **[PLESK_DEPLOY.md](./PLESK_DEPLOY.md)** — Node.js uygulama kurulumu, build, `server.js`, alt klasör deploy
- **[PLESK_ENV.md](./PLESK_ENV.md)** — Ortam değişkenleri checklist

**Önemli:** `NEXT_PUBLIC_*` değişkenleri **build öncesi** ayarlanmalıdır. `NEXT_PUBLIC_BASE_PATH` yalnızca alt klasör deploy'da gereklidir (ör. `/tr3`).

---

## Tasarım Sistemi

Projenin tüm UI standartları `FRONTEND_STANDARDS.md` dosyasında belgelenmiştir.

### Temel Prensipler
- Tüm bölümler `<Section>` bileşeni ile sarılır (tutarlı dikey boşluk)
- Yatay hizalama `<Container>` bileşeni ile sağlanır (max-width + padding)
- Başlıklar için `<Heading>`, paragraflar için `<Text>` bileşenleri kullanılır
- Ham `h1-h6` veya `p` etiketleri doğrudan kullanılmaz

### Renk Paleti
| Amaç | Renk | Tailwind Sınıfı |
|------|------|-----------------|
| Birincil | Action Blue | `blue-700` / `blue-600` |
| İkincil | Koyu Zemin | `slate-900` |
| Vurgu (CTA) | Turuncu | `orange-500` |
| Nötr | Gri Skalası | `gray-50` – `gray-800` |

### Animasyonlar
- **Scroll-triggered:** `opacity 0→1`, `y 20→0` (Framer Motion `whileInView`)
- **Spring config:** `damping: 25`, `stiffness: 300`
- **Stagger:** Kart listeleri için sıralı giriş animasyonları
- **Sayfa geçişleri:** `duration: 0.3s ease`

### Tailwind CSS v4
- PostCSS entegrasyonu (`@tailwindcss/postcss`)
- `globals.css` üzerinden `@import "tailwindcss"` kullanımı
- Ayrı `tailwind.config.*` dosyası yok (v4 CSS-first yaklaşım)

---

## Test

```bash
# Tüm testleri çalıştır
npm run test

# Tarayıcı UI'da izle
npm run test:ui

# Coverage raporu
npm run test:coverage
```

**Test Altyapısı:**
- **Vitest** — Test runner
- **@testing-library/react** — React bileşen testleri
- **@testing-library/user-event** — Kullanıcı etkileşim simülasyonu
- **@testing-library/jest-dom** — DOM matchers
- **jsdom** — Tarayıcı ortamı emülasyonu
- **@vitejs/plugin-react** — React desteği
- **@vitest/coverage-v8** — Coverage raporlama

---

## Versiyon Geçmişi

| Versiyon | Tarih | Öne Çıkan Değişiklikler |
|----------|-------|-------------------------|
| v0.54.0 | 2026-09 | **ConnectED içerik ve SSS genişletmesi:** Hero başlık/alt metin ve Development pillar açıklaması yeniden yazıldı; "Teknik yetkinlik geliştirme başlıklarımız" → "ConnectED Teknoloji ve Uzmanlık Alanları" başlığıyla ve büyük harfli kategori adlarıyla güncellendi; yeni **Sektör Vitrini** bölümü (`industryShowcase`) eklendi; "Doğru Yeteneği İş Ortaklarımızla Buluşturuyoruz" değer bölümü metni revize edildi; SSS'ye 4 yeni soru eklendi (seçme süreci süresi, eğitim formatı, eğitmenler, çalışma modeli, sektörler, başarı oranı); SSS akordeonu tek seferde bir soru açık kalacak şekilde state ile kontrol edilir hale getirildi (`useState`); alıntı kartlarında tırnak işareti stili sadeleştirildi. |
| v0.53.0 | 2026-09 | **ConnectED içerik revizyonu:** Hero istatistikleri güncellendi (1.500+, 45, %80); hero "Aramıza Katıl" CTA kaldırıldı; C·E·D maddeleri, KPI etiket-only kartlar, program adımı "Teknik sınav", Yapay Zeka gelişim hattı, placeholder metinler kaldırıldı; "Kimler için?" bölümü SSS'ye taşındı (5 soru, madde/numaralı cevap desteği); kapanış CTA LinkedIn açık pozisyonlara yönlendirildi; `next.config.ts` `images.qualities: [75, 85]`; Hero test mock düzeltmesi. |
| v0.52.0 | 2026-08 | **ConnectED sayfa içeriği:** Referans HTML ile `ConnectedClient` yeniden kurgulandı (C·E·D kartları, KPI, program akışı, gelişim hatları, kimler için, mezun alıntıları, SSS); ConnectED logoları hero (beyaz) ve açık zemin için eklendi; TR/EN sözlükler HTML metniyle hizalandı. |
| v0.51.0 | 2026-08 | **README revizyonu:** SEO schema tablosu gerçek implementasyonla hizalandı (FAQPage/HowTo/VideoObject kaldırıldı); Google sitelinks / marka araması yol haritası eklendi; ConnectED (`/connected`) sayfası, `/api/league/health` ve `src/lib/league/` dokümante edildi; Plesk deploy referansları; `NEXT_PUBLIC_SITE_URL` domain tutarlılığı notları. |
| v0.50.0 | 2026-07 | **Analizler menü ve liste UX:** Mega menüde rastgele seçilen analiz seti tarihe göre yeniden eskiye sıralanır (en yeni öne çıkan, yan liste üstten alta); listeleme sayfası kart grid aralığı `gap-8 md:gap-10` ile genişletildi. |
| v0.49.0 | 2026-07 | **Analizler mega menü ve hero revizyonu:** `AnalysesMenu` görselsiz öne çıkan + 3 yan analiz düzeni; `getStableRandomAnalysesMenuArticles` ile sayfa yüklemesine sabit rastgele seçim; menü genişliği ~1080px; Analizler hero koyu kurumsal overlay’e geçiş; liste tarihe göre sıralama ve tema renkli kart kenarlıkları; UI terminolojisi makale → analiz (TR/EN). |
| v0.48.0 | 2026-07 | **BGTS League UI revizyonu:** URL `/lig` → `/league` (legacy redirect); açık kurumsal-gaming tema; EA Sports tarzı `BGTS LİG` başlık animasyonu; `PerspectiveStage` ile hafif 3D perspektif; perspektif grid zemin; yumuşak cursor aura (`CursorParticles` canvas); kurumsal OTP e-posta şablonu; league sayfasında özel Chakra Petch font. |
| v0.47.0 | 2026-07 | **Analizler sayfası revizyonu:** Görselsiz kart tasarımı (`ArticleCardHeader`, tema renkleri, subgrid hizalı ayırıcı); modalda kapak yerine aynı header sistemi; ayrı hero görseli (`analizler-hero.png`, slider `analizler.png` korundu); standart hero tipografisi; TR makale metinlerinde yazım/dil düzeltmeleri; `getAuthorProfile()` ve kart meta alanları (`cardTags`, `cardQuote`, `cardTheme`). |
| v0.46.0 | 2026-07 | **Analizler entegrasyonu:** 7 makale tam içerik + kapak görselleri (AI Governance PDF dahil); yazar portreleri (`writer/`) ve BGTS logo fallback; `src/lib/articles.ts` (`getRandomFromLatestArticles`, `getAuthorAvatar`); Bilgi Merkezi nav'da son 5 makaleden rastgele 1 kayıt (başlık, özet, yazar fotoğrafı); `ArticleModal` yazar avatarı; TR URL `/bilgi-merkezi/analizler`. |
| v0.45.0 | 2026-07 | **BGTS League (Phase 1):** Gizli `/tr/league` personel yarışması; `@bgts.com` OTP (Gmail); haftalık sorular; demo skoru; görsel ödül vitrini; Cortex-benzeri UI (Geist); Header/Footer gizleme hydration düzeltmesi (`SiteChrome` + `x-pathname`); `LEAGUE_SECRET` / `LEAGUE_DEMO` env. |
| v0.44.0 | 2026-07 | **Makale modalı mobil UX:** `ArticleModal.tsx` kapak, başlık/meta ve gövde tek scroll alanına alındı; küçük ekranlarda header alanı gövdeyi gizleme sorunu giderildi; responsive padding, tipografi ve modal yüksekliği iyileştirildi. |
| v0.43.0 | 2026-07 | **Makaleler deneyimi iyileştirmeleri:** `ArticlesHero.tsx` ile kurumsal editorial hero; `ArticleModal.tsx` viewport'a sığan flex layout, kapak görseli tam oranında gösterim ve optimize edilmiş banner yüksekliği; `ArticlesClient.tsx` URL deep linking (`?article=<id>`) ve Suspense sınırı. **Bilgi Merkezi mega menü:** `ResourcesMenuLeftPanel.tsx` eklendi — EBINTEC etkinlik kartı, son makale ve rastgele 3'lü makale karuseli; mega menüden makale sayfasına doğrudan modal açılışı. |
| v0.42.0 | 2026-07 | **Praxilla route düzeltmesi:** Dahili route `/products/praxila` → `/products/praxilla`; `PraxillaClient.tsx`, sitemap, mega menü, arama endeksi ve legacy redirect'ler güncellendi. **Codebase temizliği:** Kullanılmayan UI bileşenleri kaldırıldı (`Button`, `ContactCard`, `CultureCard`, `MetricCard`, `TechStackGrid`, `TestimonialCard`, `ZoomableImage`); `ContactForm.tsx` kaldırılıp iletişim formu `ContactClient.tsx`'e taşındı; `src/content/software-development.ts` ve `managed-services.ts` silindi (içerik sözlüklerde); `.qoder/repowiki` ve `PROJECT_ANALYSIS.md` kaldırıldı; kullanılmayan Genç Mühendis görselleri temizlendi. **SEO altyapısı:** Statik `public/robots.txt` yerine `src/app/robots.ts` (basePath destekli dinamik robots); `src/app/manifest.ts` ile PWA manifest eklendi; `StructuredData.tsx` sadeleştirildi. **404 sayfası:** Locale-aware `NotFoundClient.tsx` eklendi. **Bağımlılık sadeleştirmesi:** Radix UI, React Hook Form, CVA, mammoth, ts-node ve kullanılmayan test paketleri kaldırıldı. |
| v0.41.0 | — | **Makaleler/Blog sistemi eklendi:** `/bilgi-merkezi/makaleler` (TR) ve `/resources/articles` (EN) sayfaları eklendi; `ArticlesClient.tsx` (kategori badge, animasyonlu kart grid, modal detay görünümü); `ArticleModal.tsx` (Markdown render, klavye erişilebilirlik); 7 makale (Yapay Zeka, Otomasyon, Güvenlik, Yönetişim, Altyapı); TR/EN ayrı veri dosyaları; sitemap ve structured data güncellemesi; mega menüye makaleler linki eklendi. |
| v0.40.0 | — | **Ürünler katalog sayfası kaldırıldı:** `ProductsClient.tsx` ve `products/page.tsx` silindi; `/urunler` route'u `ROUTE_MAP`'ten kaldırıldı; `/urunler` URL'si `/urunler/hcm` adresine yönlendiriliyor (`TR_TOP_LEVEL_ALIASES`); sitemap'ten ürünler listeleme sayfası çıkarıldı. **ISO 42001 sertifikası eklendi:** `AboutCertificationsSection` bileşenine 7. sertifika olarak ISO 42001 (Yapay Zeka Yönetim Sistemi) eklendi; grid `lg:grid-cols-7` olarak genişletildi; TR/EN sözlüklere "Yapay Zeka Yönetim Sistemi" / "AI Management System" etiketleri eklendi. **Praxila → Praxilla isim düzeltmesi:** Ürün adı TR/EN sözlüklerde, `PraxilaClient`, layout ve page bileşenlerinde, breadcrumb ve route slug'larında "Praxilla" olarak düzeltildi. **Arama endeksi zenginleştirme:** `search/data.ts` dosyasında tüm arama öğelerine İngilizce `titleEn`, `descriptionEn` alanları ve genişletilmiş `tags` (bilingual etiketler) eklendi; `SearchOverlay` bileşeni güçlendirildi. **Metin düzeltmeleri:** Cortex güvenlik bölümü, HCM açıklama ve Temenos iş ortağı metinlerinde Türkçe imla düzeltmeleri. |
| v0.39.0 | — | **İngilizce URL yapısı `/tr/en`:** Ziyaretçiye görünen İngilizce prefix `/eng/...` → `/tr/en/...`; `getLocalePrefix`, `stripLocalePrefix`, `pathnameHasLocale` helper'ları; middleware `/tr/en/*` → dahili `/eng/*` rewrite + eski `/eng/*` ve `/en/*` adreslerinden 301 yönlendirme; `localizedHref`, `switchLocalePath`, SEO canonical/hreflang, sitemap ve breadcrumb linkleri güncellendi. |
| v0.38.0 | — | **İngilizce locale kodu `eng`:** URL prefix `/en/...` → `/eng/...`; `i18n-config` locale listesi `['tr', 'eng']`; eski `/en/...` adresleri middleware ile 301 `/eng/...` yönlendirmesi; `dictionaryKey` / `htmlLang` helper'ları (`en.json` dosya adı korunuyor); `src/lib/base-path.ts` deploy prefix + locale çözümlemesi; Plesk alt klasör deploy (`NEXT_PUBLIC_BASE_PATH`, `server.js`, `PLESK_DEPLOY.md`). |
| v0.37.0 | — | **Gmail API e-posta geçişi:** Nodemailer/SMTP kaldırıldı; `googleapis` ile OAuth 2.0 Gmail API entegrasyonu; `scripts/gmail-get-refresh-token.mjs` ve `npm run gmail:auth` eklendi; `.env.example` güncellendi. **KVKK çerez onayı:** `CookieConsent.tsx` + `cookie-consent.ts`; GA yalnızca analitik onayı ile yüklenir. **Sayfa konsolidasyonu:** DevOps/SRE, İK, Genç Mühendis ve Yetenek Gelişim Modeli sayfaları kaldırıldı; kalıcı yönlendirmeler (`OBSOLETE_INTERNAL_REDIRECTS`); `/api/application` ve CV yükleme akışı kaldırıldı; kariyer içeriği Kariyer Yolları sayfasında birleştirildi. **Navigasyon:** "Yerini Al" ana nav öğesi; mega menü sadeleştirmesi. |
| v0.36.0 | — | **Türkçe URL slug altyapısı:** `src/lib/routes.ts` ile merkezi TR/EN route haritası; middleware rewrite + legacy 301 redirect; `localizedHref`, `localizedPathForLang`, `switchLocalePath` helper'ları; navigasyon, ana sayfa, ürün sayfaları, SEO/sitemap, chatbot prompt ve breadcrumb etiketleri locale-aware URL'lere taşındı; TR canonical path'ler (`/hakkimizda`, `/hizmetler/...`, `/sektorler/...`, `/urunler/...` vb.) |
| v0.35.0 | — | **i18n slug ve breadcrumb düzeltmeleri:** `tr.json` içindeki çift `breadcrumb` anahtarı birleştirildi (36 slug etiketi TR/EN eşleşmesi); breadcrumb etiketleri metadata ile hizalandı (`genc-muhendis-programi`, `yetenek-gelisim-modeli`, `hr`, `culture`, `learning`, `partnerships`, `social-contribution`, `meetsense-viewer`); `genc-muhendis-programi` metadata "Genç Mühendis Programı" / "Young Engineers Program" olarak düzeltildi; `meetsense-viewer` hreflang (`buildAlternates`) eklendi; sitemap'e `yetenek-gelisim-modeli`, `hr`, `meetsense-viewer` rotaları eklendi; site aramasına Yetenek Gelişim Modeli kaydı eklendi. |
| v0.34.0 | — | **Hakkımızda — İş Ortaklıkları ve Sertifikasyonlar geri eklendi:** Değerlerimiz ile ofis haritası arasına eski about sayfasındaki iki bölüm yeniden yerleştirildi; `AboutPartnersSection.tsx` (koyu arka plan, 9 partner logosu grid), `AboutCertificationsSection.tsx` (açık arka plan, 6 ISO sertifikası + etiketler); mevcut `about.partners` ve `about.certifications` sözlük anahtarları kullanılıyor (TR/EN). |
| v0.33.0 | — | **Hakkımızda — Sayılarla BGTS banner kartı:** Hero ile Değerlerimiz arasına `AboutStatsSection.tsx` eklendi; hero altına taşan (`-mt-14 md:-mt-24`) tek parça bar banner card (gradient üst şerit, kurumsal vektör geometri, `divide-x` istatistik barı); 5 metrik: 30+ yıllık deneyim, 2.000+ çalışan, 1.400+ mühendis, 1.500+ tamamlanan proje, 50+ yetenek gelişim programı; `about.byNumbers` sözlük anahtarı (TR/EN). **Hero başlık:** "Hakkımızda" / "About Us" olarak sadeleştirildi. |
| v0.32.0 | — | **Hakkımızda — Değerlerimiz ve Ofislerimiz revizyonu:** Değerlerimiz bloğu `AboutValuesSection.tsx` client bileşenine taşındı; tam genişlikte yığılmış paneller, büyük tipografi (`h3` + `bodyLg`), kurumsal renk token'ları ve arka plan vektör geometrisi ile premium editorial düzen; fotoğraf kullanılmıyor, "Felsefemiz" badge kaldırıldı, sözlük metinleri tam uzunlukta korunuyor; `.cursor/skills/bgts-about-values/` tasarım skill paketi eklendi. **Hero başlık:** "Güçlü Mühendislik." / "Sürdürülebilir Başarı." iki satırda render (`\n` + `<br />`, TR/EN). **Ofislerimiz:** Hizmet Noktaları bölümü tamamen kaldırıldı (harita pinleri, alt liste, `deliveryCenters` verisi); yalnızca ofis pinleri ve ofis kartları kaldı; açıklama metni sadeleştirildi. |
| v0.31.0 | — | **İletişim sayfası Ankara ofisi görseli:** Ankara ofisi için Bilkent Cyberpark görseli (`bilkent-cyberpark.jpg`) eklendi; TR/EN sözlüklerde Ankara ofis görseli `itu-ari3.jpg` → `bilkent-cyberpark.jpg` olarak güncellendi. |
| v0.30.0 | — | **Hakkımızda hero alanı ana sayfa slider formatına geçiş:** Hero bileşeni yerine ana sayfadaki HeroSlider ile aynı görsel formatta özel hero bölümü oluşturuldu; sola yaslı içerik düzeni (`max-w-4xl` başlık, `max-w-2xl` alt metin); çift katmanlı gradient overlay (`from-slate-950/90 via-slate-900/60` + `from-slate-950 via-transparent`); yükseklik `min-h-[55svh] md:h-[75vh] md:min-h-[500px]`; tipografi: başlık `text-3xl sm:text-4xl md:text-5xl lg:text-6xl drop-shadow-2xl`, alt metin `text-base md:text-xl font-light drop-shadow-lg`; yeni içerik: "Güçlü Mühendislik. Sürdürülebilir Başarı." / "30 yılı aşkın deneyimimiz ve uzman ekiplerimizle teknoloji projelerini güvenle hayata geçiriyoruz."; Hero bileşeni import'u kaldırıldı, `next/image` ile doğrudan arka plan görsel yönetimi. |
| v0.29.0 | — | **Hakkımızda hero alanı sadeleştirme:** Hero başlığı kaldırılarak yalnızca tek paragraf metin bırakıldı ("Güçlü Mühendislik Kültürümüz, Sektör Uzmanlığımız ve Deneyimli Ekiplerimizle Teknoloji Yolculuğunuza Değer Katıyoruz"); kayan istatistik barı (30 Yıl, 3000+ Proje, 14 Ülke, 850+ Uzman, 100+ Partner) tamamen kaldırıldı; hero yüksekliği `min-h-[68vh]` olarak ayarlandı; hero alt yazı okunabilirliği artırıldı (`text-xl md:text-2xl lg:text-3xl`, `font-semibold`, `drop-shadow-lg`, `max-w-3xl`, tam beyaz); Hero bileşeninde `title` ve `subtitle` prop'ları opsiyonel hale getirildi, başlık yoksa render atlanıyor; TR/EN sözlük metinleri güncellendi. |
| v0.28.0 | — | **Hakkımızda sayfası yeniden tasarımı:** Değerlerimiz bölümü alternating timeline layout ile yeniden kurgulandı (sol-sağ yaslı kartlar, merkezi çizgi ve renkli dot bağlantıları); yarı-opak geometrik SVG şekilleri arka plana dekoratif olarak eklendi (içi dolu daireler, altıgenler, baklava dilimleri); People-First görseli doğal oranında ve kesmesiz gösteriliyor; istatistik barı backdrop-blur ve responsive tipografi ile optimize edildi; iletişim formu ve sol panel kaldırılarak sayfa sadeleştirildi; "Felsefemiz" badge etiketi kaldırıldı. |
| v0.27.0 | — | **Kariyer — Staj programı ve İK içerik düzeni:** `/{lang}/career-paths` sayfasında `#staj-programi` bölümü açık (light) tema ile sayfa bütünlüğüne uyumlu hale getirildi; bölüm başlığı ve giriş metni sol kolonda, 2026 stajyer kriterleri sağ kolonda; `careers_internship` sözlüğüne `sectionTitle` ve `applyCta` (TR/EN) eklendi; tekrarlayan intro sağ kolondan kaldırıldı; başvuru CTA’sı LinkedIn şirket iş ilanlarına yönlendiriliyor. **İK / Genç Mühendis:** Yetenek Hızlandırma bileşeninde (`TalentAccelerationSection`) teslimat, ekip olgunluğu ve iş değeri alt blokları ile ilgili tip ve sözlük girdileri sadeleştirildi; `staj.jpg` görseli güncellendi. |
| v0.26.0 | — | **i18n SEO altyapısı (canonical + hreflang):** `src/lib/seo.ts` helper'ı eklendi (`buildAlternates`, `buildOgUrl`, `ogLocale`, `SITE_URL`); tüm sayfa `layout.tsx` ve ürün `page.tsx` dosyaları static `metadata` exportundan dinamik `generateMetadata` fonksiyonuna geçirildi (32 dosya); her sayfa locale'e göre TR/EN title + description üretiyor; canonical URL'ler artık doğru locale ile eşleşiyor (`/eng/about` sayfasının canonical'ı `https://bgts.com.tr/eng/about`); her sayfada hreflang etiketleri (`tr`, `en`, `x-default`) Google'a iki dilli içeriği bildiriyor; `sitemap.ts` her route için hem `/tr/...` hem `/eng/...` URL'lerini `alternates.languages` ile yayınlıyor; SEO yaklaşımı: URL slug'lar tek dil İngilizce kalır, metadata ve hreflang locale-aware yönetilir (kurumsal B2B standardı) |
| v0.25.0 | — | **Navigasyon ve mobil hero düzeltmeleri:** Yazılım Geliştirme alt menüsü yeniden sıralandı (Yazılım Geliştirme Hizmetleri ilk sırada); hizmet detay sayfası sticky sidebar başlıkları sağdaki blok başlıklarıyla eşitlendi (`domain.title`); nav menüde "Telekomünikasyon" → "Telekomünikasyon & Teknoloji", "MSP & Yönetilen Hizmetler" → "MSP & AIOps" olarak güncellendi; Ürünler mega menüsü 4 kurumsal ürüne (Cortex, HCM, Praxila, MeetSense) odaklı 2x2 grid tasarımıyla yeniden kurgulandı; mobil hero slider'da içerik kırpılması ve bir sonraki section ile çakışma giderildi (`min-h-[55svh]`, üst padding, beyaz kart `mt-8` ile artık binmiyor); slide göstergeleri her ekranda slider'ın gerçek alt-merkezinde sabitlendi, desktop'ta beyaz kartın üzerine binmesi engellendi (`md:bottom-44`) |
| v0.24.0 | — | **MSP yönetilen hizmetler kart düzeltmeleri:** KOM ve Analytics grid kartlarında sabit `h-10` başlık yüksekliğinden kaynaklanan metin çakışmaları giderildi (örn. "Servis Organizasyonu Tasarımı" başlığının altındaki liste öğeleriyle ezişmesi); başlıklar `min-h-10 leading-snug break-words` ile esnek hale getirildi |
| v0.23.0 | — | **Mobil uyumluluk ve hizmet sayfası iyileştirmeleri:** HeroSlider mobil layout optimize edildi (kompakt partner kartları, indicator düzeltmesi); Yazılım Geliştirme ve Yönetilen Hizmetler sayfalarında hizmet kartları mobilde yan yana layout'a geçirildi; Yönetilen Hizmetler kartlarına `/images/iso/` görsel eşleştirmesi eklendi (IMAGES map) |
| v0.22.0 | — | **Çoklu dil desteği (i18n):** Türkçe/İngilizce tam destek; `[lang]` dinamik rota segmenti; middleware ile otomatik dil algılama; JSON sözlük sistemi; vaka çalışmaları dil bazlı ayrımı; tüm sayfa rotaları `/{lang}/...` formatına taşındı |
| v0.21.0 | — | Favicon eklendi; HCM ürün sayfası video alanı cover görseline dönüştürüldü; İnfografik hero alanı fotoğraflı tasarıma geçirildi; Ana sayfa slider sıralama güncellendi; Vaka çalışması içerik düzeltmeleri |
| v0.20.0 | — | Sürdürülebilir Değer kolaj görselleri orijinal oranlarına uygun hale getirildi; kolaj kartları gerçek görsel boyutlarına göre yeniden boyutlandırıldı |
| v0.19.0 | — | Sayfa hero alanları fotoğraflı tasarıma geçirildi; kolaj fotoğraf hero tasarımı; Genç Mühendis içerik revizyonu; stok fotoğraflar yerine kurumsal görsellere geçiş |
| v0.18.0 | — | Logo sistemi yenilendi; beyaz logo varyantı; mega menü kart layout iyileştirmeleri; kullanılmayan referans logolar temizlendi |
| v0.17.0 | — | Kapsamlı SEO revizyonu; tüm sayfalar için metadata layout'ları; 15+ kullanılmayan bileşen temizliği; JSON-LD yapılandırılmış veri; middleware eklenmesi |
| v0.16.0 | — | Genç Mühendis Programı revizyonları; başlıklar kısaltıldı; içerikler güncellendi |
| v0.15.0 | — | Homepage slider revizyonları; footer ofis güncellemesi; gradient mask efekti; chatbot pasife alındı |
| v0.14.0 | — | Hero alanları optimizasyonu; slider ve içerik iyileştirmeleri |
| v0.13.0 | — | Mobil navigasyon tam yeniden yazım; chatbot bilgi bankası güncelleme |
| v0.12.0 | — | Responsive optimizasyon; Savunma Sanayi sayfa revizyonu |
| v0.11.0 | — | İş Ortakları sayfası; MSP görsel revizyonu; Sürdürülebilir Değer |
| v0.10.0 | — | MeetSense ve Kültür sayfası UI güncellemeleri |
| v0.9.0 | — | Cortex AI platformu; chatbot bilgi bankası genişletme |
| v0.8.0 | — | MeetSense ürün sayfası; Genç Mühendis Akademisi redesign |
| v0.6.0 | — | Nodemailer SMTP; CV yükleme ve e-posta eki |
| v0.5.0 | — | BGTS Dijital Asistan chatbot (Groq + Llama 3.3) |
| v0.4.0 | — | Codebase temizliği; Header mega menu revizyonu |
| v0.3.0 | — | Bankacılık redesign; AI Hiring Assistant; İnfografikler |

---

## Çoklu Dil Desteği (i18n)

### Mimari

```
Kullanıcı isteği (örn: /hakkimizda veya /tr/en/about)
    ↓ middleware.ts
Locale prefix yoksa → /tr/... yönlendirme
/en/... ve /eng/... → 301 /tr/en/... (legacy)
/tr/en/... → dahili /eng/... rewrite (örn. /tr/en/about → [lang]=eng/about)
/tr/ altında eski EN slug → 301 Türkçe URL
/tr/ altında TR slug → dahili route rewrite (örn. /tr/hakkimizda → about/page)
    ↓ [lang] dinamik segment + dahili klasör
getDictionary(lang) → ilgili JSON sözlük yüklenir
    ↓ Server Component
Sayfa render edilir; linkler localizedHref() ile üretilir
```

Dil değiştirici (`Header`, `MobileNav`) `switchLocalePath()` ile aynı sayfanın karşı dil URL'ine geçer (`/tr/hakkimizda` ↔ `/tr/en/about`).

### Dosya Yapısı

| Dosya | Görev |
|-------|-------|
| `src/i18n-config.ts` | Desteklenen diller (`tr`, `eng`), `dictionaryKey`, `htmlLang` |
| `src/lib/base-path.ts` | Deploy `basePath` strip/prefix; `getLocalePrefix` (`/tr`, `/tr/en`); pathname'den locale çözümleme |
| `src/lib/routes.ts` | TR/ENG slug haritası, redirect/rewrite lookup, link helper'ları |
| `src/lib/seo.ts` | Locale-aware canonical + hreflang (`buildAlternates`, `buildOgUrl`) |
| `src/get-dictionary.ts` | Server-only sözlük yükleyici fonksiyon |
| `src/dictionaries/tr.json` | Türkçe çeviriler; `breadcrumb` slug etiketleri (Türkçe URL segmentleri dahil) |
| `src/dictionaries/en.json` | İngilizce çeviriler; `breadcrumb` slug etiketleri |
| `src/middleware.ts` | Locale prefix, `/en` ve `/eng` → `/tr/en` legacy redirect, EN rewrite, TR slug rewrite/redirect, API rate limiting |
| `src/data/case-studies.tr.ts` | Vaka çalışmaları (Türkçe) |
| `src/data/case-studies.en.ts` | Vaka çalışmaları (İngilizce) |

### Yeni Route Ekleme

1. `src/app/[lang]/...` altında sayfa klasörünü oluşturun (dahili path İngilizce kalabilir)
2. `src/lib/routes.ts` içindeki `ROUTE_MAP`'e TR/EN slug çiftini ekleyin
3. Gerekirse `TR_LEGACY_REDIRECTS`'e eski slug → yeni TR slug eşlemesi ekleyin
4. `src/dictionaries/*/json` breadcrumb anahtarlarına yeni segment etiketlerini ekleyin
5. Navigasyon ve arama endeksinde `localizedHref()` / dahili path kullanın

---

## Katkıda Bulunma

1. Yeni özellik için branch oluşturun:
   ```bash
   git checkout -b feature/yeni-ozellik
   ```
2. Değişikliklerinizi commit'leyin:
   ```bash
   git commit -m 'feat: yeni özellik eklendi'
   ```
3. Branch'i push edin:
   ```bash
   git push origin feature/yeni-ozellik
   ```
4. Pull Request açın.

**Commit Mesajı Kuralları:**

| Prefix | Kullanım |
|--------|----------|
| `feat:` | Yeni özellik |
| `fix:` | Hata düzeltme |
| `refactor:` | Yapısal iyileştirme |
| `style:` | Stil değişikliği (mantık yok) |
| `docs:` | Dokümantasyon |
| `chore:` | Build, bağımlılık, yapılandırma |
| `test:` | Test ekleme/düzeltme |
| `perf:` | Performans iyileştirmesi |

---

## Lisans

Bu proje özel (private) bir projedir. Tüm hakları saklıdır.

© 2026 BGTS — Business & Global Technology Solutions


## BGTS Tombala

[Tombala kurulumu ve test akışı](tombala/OKU.md) Vercel önizlemesini ve şirket sunucusundaki ortak masayı açıklar.

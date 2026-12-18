<div align="center">

<img src="docs/banner.svg" alt="ISBN Atlas — Edition & Barcode Inspector" width="100%" />

<br />
<br />

[![Live Demo](https://img.shields.io/badge/LIVE_DEMO-methehan.github.io/isbn--atlas-b8502e?style=for-the-badge&logo=githubpages&logoColor=white)](https://methehan.github.io/isbn-atlas/)
[![Deploy Status](https://img.shields.io/github/actions/workflow/status/MeTheHan/isbn-atlas/deploy.yml?style=for-the-badge&label=PAGES_BUILD&logo=githubactions&logoColor=white)](https://github.com/MeTheHan/isbn-atlas/actions/workflows/deploy.yml)
[![PWA Ready](https://img.shields.io/badge/PWA-iOS_%26_Android-196b54?style=for-the-badge&logo=pwa&logoColor=white)](https://methehan.github.io/isbn-atlas/)

[![React](https://img.shields.io/badge/React-19-16171a?style=flat-square&logo=react&logoColor=61dafb)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-16171a?style=flat-square&logo=typescript&logoColor=3178c6)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-16171a?style=flat-square&logo=vite&logoColor=646cff)](https://vite.dev/)
[![ZXing](https://img.shields.io/badge/ZXing_+_BarcodeDetector-Dual_Engine-16171a?style=flat-square)](https://github.com/zxing-js/browser)
[![License: MIT](https://img.shields.io/badge/License-MIT-b8502e?style=flat-square)](LICENSE)

<p>
  <strong>🇹🇷 <a href="#-türkçe">Türkçe</a></strong> &nbsp;·&nbsp;
  <strong>🇬🇧 <a href="#-english">English</a></strong> &nbsp;·&nbsp;
  <strong>🎬 <a href="#-canlı-önizleme--live-walkthrough">Demo GIF</a></strong> &nbsp;·&nbsp;
  <strong>📱 <a href="#-ios--android-pwa-kurulumu">iOS PWA</a></strong> &nbsp;·&nbsp;
  <strong>⚙️ <a href="#-mimari--architecture">Mimari</a></strong>
</p>

</div>

---

## 🎬 Canlı Önizleme · Live Walkthrough

<div align="center">

<img src="docs/demo.gif" alt="ISBN Atlas Live Walkthrough — TR/EN Lookup, Edition Dossier, ISBN Anatomy, Optical Scanner & History" width="880" />

<br />

<sub><i>Canlı uygulama akışı: Örnek kitap sorgulama → Basım ve Yayın Künyesi → ISBN Yapısal Çözümleme → TR/EN dil geçişi → Optik Kamera Tarayıcı → Geçmiş & CSV/JSON dışa aktarma.</i></sub>

</div>

<br />

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/preview-lookup-tr.png" alt="ISBN Lookup & Edition Record" width="100%" />
      <br />
      <sub><b>📖 Basım Künyesi & ISBN Yapısal Çözümleme</b></sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/preview-scanner.png" alt="Precision Optical Camera Scanner" width="100%" />
      <br />
      <sub><b>📷 Gelişmiş Optik Kamera Tarayıcı</b></sub>
    </td>
  </tr>
</table>

---

## 🇹🇷 Türkçe

**ISBN Atlas**, kitapların arka kapağındaki barkodu kamerayla tarayarak veya ISBN-10 / ISBN-13 numarasını yazarak **basım/baskı bilgisi, yayınevi, yayın tarihi, sayfa sayısı, format ve uluslararası ISBN yapısal çözümlemesini** anında öğrenmenizi sağlayan modern, çift dilli (TR / EN) ve **iOS/Android PWA** uyumlu bir web uygulamasıdır.

### ✨ Öne Çıkan Özellikler

| Özellik | Açıklama |
| --- | --- |
| 📷 **Çift Motorlu Optik Tarayıcı** | Destekleyen cihazlarda donanım hızlandırmalı yerel `BarcodeDetector` API, diğerlerinde `TRY_HARDER` yapılandırmalı `@zxing/browser` (EAN-13 / EAN-8 / UPC-A / CODE-128) motoru otomatik seçilir. |
| 🎯 **Çoklu Kare Doğrulama** | Hatalı/gürültülü tek kare okumalarını elemek için ardışık tutarlı geçerli ISBN okuması arar ve kitap dışı (ör. market) barkodlarını anında filtreler. |
| 🔦 **Pro Kamera Kontrolleri** | Ön/arka kamera değiştirme, **flaş (torch)**, **dijital zoom**, sentezlenmiş sesli onay (Web Audio API), mobil titreşim ve **fotoğraftan barkod okuma**. |
| 📖 **Basım & Yayın Künyesi** | **Google Books** ve **Open Library** kataloglarını paralel sorgular; basım/baskı bilgisi, yayınevi, yayın tarihi, sayfa sayısı, format ve dış katalog bağlantıları (WorldCat, Open Library, Google Books) sunar. |
| 🧬 **Çevrimdışı ISBN Anatomisi** | ISBN-10 ↔ ISBN-13 dönüşümü, Mod-10/Mod-11 kontrol basamağı doğrulaması ve Türkiye (`975`, `605`, `625`) dahil uluslararası ülke/dil grubu çözümlemesi çevrimdışı çalışır. |
| 📱 **iOS & Android PWA** | iPhone/iPad Safari'de tam ekran uygulama deneyimi, `apple-touch-icon`, çentik (safe-area) uyumu, ana ekran tarayıcı kısayolu ve Service Worker önbelleklemesi. |
| 🗂️ **Geçmiş & Dışa Aktarma** | Tüm taramalar yerel olarak saklanır; tek tıkla **CSV** veya **JSON** olarak indirilebilir. |

---

## 🇬🇧 English

**ISBN Atlas** is a modern, bilingual (Turkish / English), installable **iOS & Android PWA** for inspecting book **editions, publishers, publication metadata, and ISBN structural anatomy** via manual ISBN-10 / ISBN-13 lookup or a precision optical camera barcode scanner.

### ✨ Key Features

- **📷 Dual-Engine Optical Scanner**: Automatically picks the hardware-accelerated native `BarcodeDetector` API when available, falling back seamlessly to `@zxing/browser` with `TRY_HARDER` hints.
- **🎯 Multi-Frame Consensus & Checksum Filter**: Requires consecutive identical valid-checksum ISBN reads before locking — eliminating false positives and flagging non-book barcodes.
- **🔦 Pro Camera Controls & Photo Upload**: Camera switching, flashlight/torch, digital zoom slider, Web Audio API beep, haptic feedback, plus image upload scanning for desktop or saved photos.
- **📖 Multi-Catalog Edition Dossier**: Queries **Google Books** and **Open Library** in parallel with graceful fallback, surfacing edition/printing info, publisher, publish date, pages, localized format, and external catalog links.
- **🧬 Offline ISBN-10 / ISBN-13 Anatomy**: Instant conversion, Mod-10/Mod-11 checksum verification, and GS1 / Registration Group decoding even without internet access.
- **🗂️ Persistent History & Export**: Saves lookups and camera scans locally with one-click **CSV** and **JSON** export.

---

## ⚙️ Mimari · Architecture

```mermaid
flowchart LR
    A["📷 Camera / Photo Upload"] --> B{"Barcode Engine"}
    B -- "Chromium / Android" --> C["Native BarcodeDetector"]
    B -- "Safari / Firefox / Fallback" --> D["ZXing MultiFormat"]
    C & D --> E["Multi-Frame Consensus<br/>& Mod-10 ISBN Filter"]
    F["⌨️ Manual ISBN-10 / 13"] --> G["ISBN Anatomy Parser<br/>(Offline GS1 / Region / Checksum)"]
    E --> G
    G --> H["Parallel Catalog Lookup"]
    H --> I["Google Books API"]
    H --> J["Open Library API"]
    I & J --> K["📖 Edition Dossier &<br/>Local History (CSV/JSON)"]
```

---

## 📱 iOS & Android PWA Kurulumu

| Platform | Kurulum Adımları / How to Install |
| --- | --- |
| **iPhone / iPad (Safari)** | [https://methehan.github.io/isbn-atlas/](https://methehan.github.io/isbn-atlas/) adresini Safari'de açın → Alt menüden **Paylaş (↑)** simgesine dokunun → **Ana Ekrana Ekle**'yi seçin. |
| **Android (Chrome / Edge)** | Canlı siteyi açın → Uygulama içi **Yükle** butonuna veya tarayıcı menüsünden **Uygulamayı yükle** seçeneğine dokunun. |
| **Desktop (Chrome / Edge)** | Adres çubuğundaki kurulum simgesine tıklayarak bağımsız masaüstü uygulaması olarak çalıştırın. |

---

## 🚀 Kurulum · Getting Started

```bash
# 1. Clone the repository / Repoyu klonlayın
git clone https://github.com/MeTheHan/isbn-atlas.git
cd isbn-atlas

# 2. Install dependencies / Bağımlılıkları yükleyin
npm install

# 3. Start development server / Geliştirme sunucusunu başlatın
npm run dev

# 4. Build for production / Üretim derlemesi alın
npm run build
```

> **Note / Not:** Browser camera access (`getUserMedia`) requires a secure context (`https://` or `http://localhost`).

<details>
<summary><b>📁 Proje Klasör Yapısı · Project Structure</b></summary>

```text
├── .github/workflows/
│   └── deploy.yml                # Automated GitHub Pages CI/CD
├── docs/
│   ├── banner.svg                # Animated optical scanner hero banner
│   ├── demo.gif                  # Live app walkthrough GIF
│   ├── preview-lookup-tr.png     # Lookup & ISBN anatomy screenshot
│   └── preview-scanner.png       # Camera scanner HUD screenshot
├── public/
│   ├── icons/                    # PNG icons (180px iOS, 192px, 512px, maskable)
│   ├── favicon.svg
│   ├── manifest.webmanifest      # PWA manifest & camera shortcut
│   └── sw.js                     # Offline-capable Service Worker
└── src/
    ├── components/
    │   ├── BarcodeScanner.tsx    # Dual-engine camera + photo upload scanner
    │   ├── BookResultCard.tsx    # Edition dossier, ISBN anatomy & catalog links
    │   ├── HistoryPanel.tsx      # Local history with CSV / JSON export
    │   └── PwaInstallBanner.tsx  # iOS Safari & Android/Desktop install banner
    ├── i18n/
    │   └── translations.ts       # Complete TR & EN dictionary
    ├── services/
    │   └── bookLookup.ts         # Parallel Google Books + Open Library client
    ├── utils/
    │   ├── audio.ts              # Web Audio API feedback tones
    │   └── isbn.ts               # ISBN-10/13 validator, converter & parser
    ├── App.tsx
    ├── index.css
    └── main.tsx
```

</details>

---

<div align="center">

📄 Distributed under the **MIT License** — see [LICENSE](LICENSE) for details.

<sub>Built with React, TypeScript, Vite & Optical Precision · <a href="https://methehan.github.io/isbn-atlas/">Try ISBN Atlas Live →</a></sub>

</div>

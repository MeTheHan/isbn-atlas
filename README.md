<div align="center">

# 📚 ISBN Atlas

**Basım & Barkod Çözümleyici · Edition & Barcode Inspector**

[![React](https://img.shields.io/badge/React-19-16171a?style=flat-square&logo=react&logoColor=61dafb)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-16171a?style=flat-square&logo=typescript&logoColor=3178c6)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-16171a?style=flat-square&logo=vite&logoColor=646cff)](https://vite.dev/)
[![PWA Ready](https://img.shields.io/badge/PWA-iOS%20%26%20Android-196b54?style=flat-square)](https://methehan.github.io/isbn-atlas/)
[![License: MIT](https://img.shields.io/badge/License-MIT-b8502e?style=flat-square)](LICENSE)

🚀 **Live Demo / Canlı Site:** https://methehan.github.io/isbn-atlas/

*Türkçe & English · Çift Dilli ISBN Sorgulama, iOS/Android PWA ve Gelişmiş Kamera Barkod Tarayıcı*

[🇹🇷 Türkçe](#-türkçe) · [🇬🇧 English](#-english)

</div>

---

## 🇹🇷 Türkçe

**ISBN Atlas**, kitapların arka kapağındaki barkodu kamerayla tarayarak veya ISBN-10 / ISBN-13 numarasını yazarak **basım/baskı bilgisi, yayınevi, yayın tarihi, sayfa sayısı, format ve uluslararası ISBN yapısal çözümlemesini** anında öğrenmenizi sağlayan modern ve çift dilli (TR / EN) bir web uygulamasıdır.

### ✨ Öne Çıkan Özellikler

- **📷 Gelişmiş Optik Kamera Tarayıcı**
  - **Çift Motorlu Mimari**: Destekleyen tarayıcılarda donanım hızlandırmalı yerel `BarcodeDetector` API'sini, diğer tarayıcılarda ise `TRY_HARDER` yapılandırmalı `@zxing/browser` motorunu otomatik olarak devreye alır.
  - **Çoklu Kare Doğrulama (Consensus Filter)**: Gürültülü/hatalı tek kare okumalarını engellemek için arka arkaya tutarlı geçerli ISBN okuması arar.
  - **Anlık ISBN Kontrol Basamağı Filtresi**: Yalnızca `978` / `979` ön ekli ve Mod-10 kontrol basamağı geçerli kitap barkodlarını kabul eder; kitap dışı (ör. market) barkodlarında kullanıcıyı uyarır.
  - **Donanım Kontrolleri**: Ön/arka kamera değiştirme, cihaz destekliyorsa **flaş (torch)** ve **dijital yakınlaştırma (zoom)**, sesli onay (Web Audio API) ve mobil titreşim desteği.
  - **Fotoğraftan Barkod Okuma**: Kamerasız cihazlarda veya galerideki barkod fotoğraflarıyla doğrudan tarama yapabilir.
- **📖 Basım ve Yayın Künyesi (Çoklu Katalog)**
  - **Google Books** ve **Open Library** kataloglarını paralel sorgular ve verileri birleştirir.
  - Basım / baskı bilgisi, yayınevi, yayın tarihi, sayfa sayısı, yayın dili, format, kitap özeti, konu etiketleri ve dış katalog doğrulama bağlantıları (Google Books, Open Library, WorldCat).
- **🧬 Çevrimdışı ISBN Yapısal Çözümleyici**
  - ISBN-10 ↔ ISBN-13 otomatik dönüşüm ve standart tireleme.
  - GS1 ön eki (`978` / `979`), Ülke/Dil Grubu (Türkiye `975`, `605`, `625` dahil kapsamlı uluslararası tablo), Yayıncı/Basım kodu ve Kontrol Basamağı ayrıştırması — kitap çevrimiçi kataloglarda yer almasa bile çalışır.
- **🗂️ Tarama Geçmişi & Dışa Aktarma**
  - Sorgulanan ve taranan kitapları yerel depolamada (`localStorage`) saklar; tek tıkla **CSV** veya **JSON** olarak dışa aktarır.
- **🌍 Tam TR / EN Dil Desteği**
  - Arayüz, tarayıcı uyarıları, format adları ve ISBN bölge açıklamaları tek tıkla Türkçe ve İngilizce arasında geçiş yapar.
- **📱 iOS & Android PWA (Ana Ekrana Ekle)**
  - iPhone / iPad Safari'de **Paylaş → Ana Ekrana Ekle** ile tam ekran uygulama deneyimi (`apple-touch-icon`, `viewport-fit=cover`, safe-area uyumu ve çevrimdışı Service Worker önbelleği).

---

## 🇬🇧 English

**ISBN Atlas** is a modern, bilingual (Turkish / English) web application for inspecting book **editions, publishers, publication metadata, and ISBN structural anatomy** via manual ISBN-10 / ISBN-13 lookup or a precision optical camera barcode scanner.

### ✨ Key Features

- **📷 Precision Optical Camera Scanner**
  - **Dual-Engine Detection**: Automatically uses the hardware-accelerated native `BarcodeDetector` API where available, falling back seamlessly to `@zxing/browser` (`EAN-13`, `EAN-8`, `UPC-A`, `CODE-128` with `TRY_HARDER`).
  - **Multi-Frame Consensus & Checksum Filter**: Requires consecutive identical valid-checksum ISBN reads before locking, eliminating false positives and flagging non-book barcodes.
  - **Pro Camera Controls**: Camera switching, flashlight/torch toggle, digital zoom slider (when supported by device), synthesized audio beep (Web Audio API), and haptic vibration.
  - **Scan from Photo**: Upload any barcode photo or screenshot to decode ISBNs without a camera.
- **📖 Edition & Publication Record (Multi-Catalog)**
  - Queries **Google Books** and **Open Library** in parallel and merges results with graceful fallback.
  - Displays edition/printing info, publisher, publication date, page count, language, physical format, synopsis, subjects, and external catalog verification links (Google Books, Open Library, WorldCat).
- **🧬 Offline ISBN Structural Anatomy**
  - Automatic ISBN-10 ↔ ISBN-13 conversion and Mod-10 / Mod-11 checksum validation.
  - Breaks down GS1 prefix (`978`/`979`), Registration Group (country/language), Publisher & Edition element, and Check Digit — works even offline or for unindexed titles.
- **🗂️ History & Export**
  - Persists recent lookups and camera scans in `localStorage` with one-click **CSV** and **JSON** export.
- **📱 iOS & Android PWA Support**
  - Full standalone installable app experience on iOS Safari (**Share → Add to Home Screen**) and Android/Desktop with PNG app icons, safe-area insets, home-screen scanner shortcut, and offline Service Worker caching.

---

## 🛠️ Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 19 + TypeScript |
| Bundler | Vite 8 |
| Barcode Engine | Native `BarcodeDetector` API + `@zxing/browser` / `@zxing/library` |
| Icons | `lucide-react` |
| Data Sources | Google Books API & Open Library API (no API key required) |

## 🚀 Getting Started / Kurulum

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

## 📁 Project Structure

```text
src/
├── components/
│   ├── BarcodeScanner.tsx   # Dual-engine camera + image upload ISBN scanner
│   ├── BookResultCard.tsx   # Edition dossier, ISBN anatomy & catalog links
│   └── HistoryPanel.tsx     # Local history with CSV / JSON export
├── i18n/
│   └── translations.ts      # Complete TR & EN localization dictionary
├── services/
│   └── bookLookup.ts        # Parallel Google Books + Open Library client
├── utils/
│   ├── audio.ts             # Web Audio API feedback tones
│   └── isbn.ts              # ISBN-10/13 validator, converter & anatomy parser
├── App.tsx
└── index.css
```

## 📄 License

Distributed under the **MIT License**. See [LICENSE](LICENSE) for details.

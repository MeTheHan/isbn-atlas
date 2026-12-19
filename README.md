<div align="center">

<img src="./assets/header.svg" alt="ISBN Atlas — Precision Optical ISBN Scanner & Edition Inspector" width="100%" />

<br />
<br />

<a href="https://methehan.github.io/isbn-atlas/">
  <img src="https://img.shields.io/badge/LAUNCH_LIVE_APP-methehan.github.io/isbn--atlas-b8502e?style=for-the-badge&logo=githubpages&logoColor=white" alt="Launch Live App" height="34" />
</a>

<br />
<br />

[![GitHub Stars](https://img.shields.io/github/stars/MeTheHan/isbn-atlas?style=flat-square&color=b8502e&labelColor=16171a)](https://github.com/MeTheHan/isbn-atlas/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/MeTheHan/isbn-atlas?style=flat-square&color=196b54&labelColor=16171a)](https://github.com/MeTheHan/isbn-atlas/network/members)
[![License: MIT](https://img.shields.io/github/license/MeTheHan/isbn-atlas?style=flat-square&color=f7f4ee&labelColor=16171a)](./LICENSE)
[![Pages Build](https://img.shields.io/github/actions/workflow/status/MeTheHan/isbn-atlas/deploy.yml?style=flat-square&label=pages&labelColor=16171a)](https://github.com/MeTheHan/isbn-atlas/actions/workflows/deploy.yml)
[![React 19](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=61dafb&labelColor=16171a)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=flat-square&logo=typescript&logoColor=3178c6&labelColor=16171a)](https://www.typescriptlang.org/)
[![Vite 8](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=646cff&labelColor=16171a)](https://vite.dev/)
[![PWA Ready](https://img.shields.io/badge/PWA-iOS_%26_Android-196b54?style=flat-square&labelColor=16171a)](https://methehan.github.io/isbn-atlas/)

<p>
  <a href="#see-it-in-action">Demo</a> &nbsp;·&nbsp;
  <a href="#why-isbn-atlas">Why ISBN Atlas</a> &nbsp;·&nbsp;
  <a href="#features">Features</a> &nbsp;·&nbsp;
  <a href="#architecture">Architecture</a> &nbsp;·&nbsp;
  <a href="#quick-start--self-hosting">Quick Start</a> &nbsp;·&nbsp;
  <a href="#local-development">Development</a> &nbsp;·&nbsp;
  <a href="./CONTRIBUTING.md">Contributing</a>
</p>

</div>

---

<div align="center">
  <a href="https://methehan.github.io/isbn-atlas/">
    <img src="./assets/hero-banner.jpg" alt="ISBN Atlas on Desktop and iOS Standalone PWA" width="100%" />
  </a>
</div>

---

## See It In Action

<div align="center">
  <img src="./assets/demo.gif" alt="ISBN Atlas Live Walkthrough" width="880" />
</div>

Point your camera at any book's back cover—or enter an ISBN-10/13—to validate its checksum, decode its regional publishing anatomy, merge edition records from Google Books and Open Library, switch seamlessly between **TR** and **EN**, and export your catalog history to CSV or JSON.

---

## Why ISBN Atlas?

Looking up a book's exact **edition / printing record**, publisher, and ISBN breakdown shouldn't require installing ad-heavy store apps, paying for API keys, or guessing why a Turkish (`975`, `605`, `625`) or international ISBN failed on a single-database lookup. **ISBN Atlas** runs 100% client-side in your browser or as an installed iOS/Android PWA with zero tracking and zero backend required.

| Capability | ISBN Atlas | Generic Barcode Scanners | Single-Catalog Web Lookups | Bookstore Apps |
| --- | :---: | :---: | :---: | :---: |
| **Hybrid Camera Scanner** (`BarcodeDetector` + ZXing-C++ WASM) | ✅ | ⚠️ Varies | ❌ | ✅ |
| **Multi-Frame Consensus & Mod-10 ISBN Filter** | ✅ | ❌ Accepts non-books | ❌ | ⚠️ Basic |
| **Parallel Multi-Catalog Merge** (Google Books + Open Library) | ✅ | ❌ | ❌ Single source | ❌ Store-locked |
| **Offline ISBN-10 ↔ 13 Conversion & Regional Anatomy** | ✅ | ❌ | ⚠️ Partial | ❌ |
| **Native Bilingual UI (TR / EN)** | ✅ | ❌ | ❌ | ⚠️ Region-locked |
| **Installable iOS & Android PWA + Photo Upload Scan** | ✅ | ❌ | ❌ | ❌ App Store only |
| **100% Client-Side Privacy + CSV/JSON Export** | ✅ | ❌ Ads / Telemetry | ⚠️ Varies | ❌ Account required |

---

## Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>📷 Precision Dual-Engine Scanner</h3>
      <p>
        Opens the camera at the highest resolution the device offers (4K &rarr; 1080p &rarr; 720p), enables continuous autofocus, defaults to 2x zoom with an auto-zoom sweep, and supports tap-to-focus where the browser exposes it. Frames are decoded at native resolution from a centre crop plus the full frame, with grayscale/contrast/sharpen preprocessing, using the native <code>BarcodeDetector</code> where available and a self-hosted <strong>ZXing-C++ (WebAssembly)</strong> engine everywhere else, including iOS Safari. Multi-frame consensus locking, non-book barcode rejection, live sharpness and lighting hints, torch, hi-res still capture (Android), native phone-camera capture, and deep tiled photo decoding.
      </p>
    </td>
    <td width="50%" valign="top">
      <h3>📖 Edition &amp; Publication Dossier</h3>
      <p>
        Queries <strong>Google Books</strong> and <strong>Open Library</strong> in parallel and intelligently merges results into a structured editorial card: edition/printing info, publisher, publication date, page count, localized format, language, cover art, synopsis, subjects, and one-click external verification links (Google Books, Open Library, WorldCat).
      </p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🧬 Offline ISBN Structural Anatomy</h3>
      <p>
        Even without an internet connection—or for rare, unindexed titles—ISBN Atlas validates Mod-10/Mod-11 checksums, converts between <strong>ISBN-10</strong> and <strong>ISBN-13</strong>, formats standard hyphenation, and decodes GS1 prefixes (<code>978</code>/<code>979</code>), Registration Groups (including Türkiye <code>975</code>, <code>605</code>, <code>625</code>), publisher/edition elements, and check digits.
      </p>
    </td>
    <td width="50%" valign="top">
      <h3>📱 Bilingual TR/EN &amp; iOS/Android PWA</h3>
      <p>
        Built as an installable Progressive Web App with PNG <code>apple-touch-icon</code>, <code>viewport-fit=cover</code> safe-area insets, a standalone camera shortcut (<code>?tab=scanner</code>), offline Service Worker caching, persistent <code>localStorage</code> history, one-click <strong>CSV / JSON</strong> export, and instant <strong>Turkish / English</strong> switching.
      </p>
    </td>
  </tr>
</table>

---

## Architecture

```mermaid
flowchart TD
    User["Reader / Collector (Desktop, iOS PWA, Android)"] --> InputChoice{"Input Mode"}

    InputChoice -- "Live Camera / Photo" --> Scanner["BarcodeScanner.tsx"]
    Scanner --> EngineCheck{"BarcodeDetector available?"}
    EngineCheck -- "Yes (Chromium/Android)" --> Native["Native BarcodeDetector on ROI crop"]
    EngineCheck -- "Always" --> ZXing["ZXing-C++ WASM + preprocessing (ROI, full frame, enhanced)"]
    Native & ZXing --> Filter["Multi-Frame Consensus & Mod-10 ISBN Filter"]

    InputChoice -- "Manual Entry / Sample Chip" --> Parser
    Filter -- "Valid ISBN-10 / ISBN-13" --> Parser["isbn.ts — Offline Anatomy & Checksum Engine"]

    Parser --> Anatomy["GS1 Prefix · Region Group · Publisher/Edition · Check Digit"]
    Parser --> Lookup["bookLookup.ts — Parallel Fetch (8s timeout)"]

    Lookup --> GB["Google Books API"]
    Lookup --> OLData["Open Library Books API"]
    Lookup --> OLEd["Open Library Edition API"]

    GB & OLData & OLEd --> Merge["Metadata Merger & Format Localizer"]
    Anatomy & Merge --> UI["BookResultCard.tsx (TR / EN)"]
    UI --> History["HistoryPanel.tsx (localStorage · CSV / JSON Export)"]
    SW["Service Worker (public/sw.js)"] -. "Cache-First Assets · Network-First APIs" .- Lookup
```

---

## Deep Dives

<details>
<summary><b>🔒 Technical &amp; Privacy Deep Dive</b></summary>

- **Zero Backend, Zero Telemetry**: All barcode decoding runs locally in your browser memory. Camera streams (`getUserMedia`) are never transmitted or recorded, and tracks are immediately stopped when a barcode locks or when you leave the scanner tab.
- **Resilient Multi-Source Fallback**: If Google Books rate-limits a request (e.g., HTTP 429) or lacks a specific regional edition, Open Library's `/api/books` and `/isbn/{isbn}.json` endpoints seamlessly populate edition name, revision, page count, physical format, and cover art.
- **Offline Caching Strategy (`public/sw.js`)**: Uses a Network-First strategy for HTML navigations and book API responses (so previously inspected books remain accessible offline) and Cache-First for same-origin static assets.

</details>

<details>
<summary><b>🧬 ISBN Structural Anatomy Reference</b></summary>

Every valid 13-digit ISBN (`978-975-363802-9`) is parsed offline in `src/utils/isbn.ts` into four standardized segments:

| Segment | Example | Meaning |
| --- | :---: | --- |
| **GS1 Prefix** | `978` / `979` | International Bookland industry identifier |
| **Registration Group** | `975`, `605`, `625` | Country or language group (e.g., Türkiye `975`/`605`/`625`, English `0`/`1`, French `2`, German `3`, Japan `4`, etc. — 60+ prefixes supported) |
| **Publisher & Edition Element** | `363802` | Identifies the publisher and specific title/edition |
| **Check Digit** | `9` | Mod-10 (ISBN-13) or Mod-11 (ISBN-10) mathematical validation digit |

</details>

<details>
<summary><b>📱 iOS Safari &amp; Android PWA Installation Guide</b></summary>

- **iPhone / iPad (Safari)**:
  1. Open [https://methehan.github.io/isbn-atlas/](https://methehan.github.io/isbn-atlas/) in Safari.
  2. Tap the **Share** button (`↑`) in the bottom toolbar.
  3. Select **Add to Home Screen** (`Ana Ekrana Ekle`) and tap **Add**.
  4. Launch **ISBN Atlas** directly from your home screen in full-screen standalone mode with native safe-area padding.
- **Android (Chrome / Edge)**: Open the live URL and tap the in-app **Install** banner (or browser menu → *Install app*). Long-press the app icon for the quick **Scan / Tara** shortcut.

</details>

<details>
<summary><b>❓ Frequently Asked Questions (FAQ)</b></summary>

**Why does camera scanning require HTTPS?**  
Modern browsers restrict `navigator.mediaDevices.getUserMedia` to secure contexts (`https://` or `http://localhost`). The live GitHub Pages deployment enforces HTTPS automatically.

**What if a book isn't found in Google Books or Open Library?**  
ISBN Atlas still validates the checksum, converts between ISBN-10 and ISBN-13, displays the complete regional/structural ISBN anatomy, and provides direct verification links to WorldCat, Open Library, and Google Books.

**Can I scan barcodes on a desktop without a webcam?**  
Yes. Click **Scan from Photo** (`Fotoğraftan Tara`) in the Camera Scanner tab to decode ISBN barcodes from any image file or screenshot.

</details>

---

## Quick Start / Self-Hosting

ISBN Atlas is a static client-side app with **zero environment variables or API keys required**.

### Deploy Your Own Copy on GitHub Pages
1. **Fork** `MeTheHan/isbn-atlas`.
2. In your fork, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push any commit to `main` (or manually trigger `.github/workflows/deploy.yml`) — your HTTPS PWA goes live automatically.

### Build Static Bundle for Any Host (Netlify, Vercel, Cloudflare Pages, Nginx)

```bash
git clone https://github.com/MeTheHan/isbn-atlas.git
cd isbn-atlas
npm install
npm run build
# Serve the generated ./dist directory over HTTPS
```

---

## Local Development

**Prerequisites:** Node.js `>= 20` and `npm`.

```bash
# Clone & install dependencies
git clone https://github.com/MeTheHan/isbn-atlas.git
cd isbn-atlas
npm install

# Start local dev server (http://localhost:5173)
npm run dev

# Lint with oxlint
npm run lint

# Type-check & build production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## Star History

<div align="center">
  <a href="https://star-history.com/#MeTheHan/isbn-atlas&Date">
    <img src="https://api.star-history.com/svg?repos=MeTheHan/isbn-atlas&type=Date&theme=dark" alt="Star History Chart" width="100%" />
  </a>
</div>

---

<div align="center">

If **ISBN Atlas** saved you time cataloging books or inspecting editions, consider giving it a ⭐ on GitHub!

Released under the [MIT License](./LICENSE) · [Security Policy](./SECURITY.md) · [Contributing Guide](./CONTRIBUTING.md)

</div>

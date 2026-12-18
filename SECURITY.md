# Security Policy

## Supported Versions

ISBN Atlas is a client-side Progressive Web App deployed continuously from the `main` branch. Only the latest release on `main` is actively supported with security updates.

| Version | Supported |
| --- | --- |
| `1.x` (`main`) | :white_check_mark: |

## Privacy & Client-Side Architecture

- **Zero Backend Storage**: ISBN Atlas runs entirely in the browser. Camera video frames are processed locally via the browser's `BarcodeDetector` API or `@zxing/browser` and are never uploaded to any server.
- **External Network Calls**: Only validated ISBN numbers are queried against public, unauthenticated catalog endpoints (`googleapis.com/books/v1/volumes` and `openlibrary.org`).
- **Local Data**: Search history and language preferences are stored solely in the user's browser `localStorage`.

## Reporting a Vulnerability

If you discover a security vulnerability (for example, XSS via untrusted catalog metadata, Service Worker cache poisoning, or dependency vulnerabilities), please **do not** open a public GitHub issue.

Instead:
1. Use GitHub's **Private Vulnerability Reporting** ("Report a vulnerability") under the **Security** tab of `MeTheHan/isbn-atlas`.
2. Include a clear description of the issue, reproduction steps, affected browser/OS, and potential impact.

We will acknowledge reports within **72 hours** and work with you on a coordinated fix and disclosure.

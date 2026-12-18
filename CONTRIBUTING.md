# Contributing to ISBN Atlas

Thank you for your interest in contributing to **ISBN Atlas**! Whether you're improving optical barcode detection, expanding international ISBN registration groups, refining TR/EN translations, or enhancing iOS/Android PWA polish, your contributions are welcome.

## Development Setup

```bash
git clone https://github.com/MeTheHan/isbn-atlas.git
cd isbn-atlas
npm install
npm run dev
```

### Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite development server (`http://localhost:5173`) |
| `npm run build` | Type-check (`tsc -b`) and create production bundle (`dist/`) |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run `oxlint` across the codebase |

## Guidelines

1. **Fork & Branch**: Create a descriptive branch from `main` (e.g. `feat/isbn-group-prefixes` or `fix/ios-torch-capability`).
2. **Bilingual Parity (TR & EN)**: Any user-facing string added to `src/i18n/translations.ts` must include both Turkish (`tr`) and English (`en`) translations.
3. **Client-Side Privacy**: Do not introduce tracking scripts, analytics beacons, or external uploads of camera frames.
4. **Verify Before Opening a PR**: Run `npm run lint` and `npm run build` to ensure zero TypeScript or bundler errors.
5. **Commit Style**: Prefer clear Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).

## Ideas for Contributions

- Additional ISBN registration group prefixes in `src/utils/isbn.ts`
- Additional public, CORS-friendly bibliographic catalog fallbacks in `src/services/bookLookup.ts`
- Accessibility and keyboard-navigation refinements
- Additional language packs beyond TR & EN

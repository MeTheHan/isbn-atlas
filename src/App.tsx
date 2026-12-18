import React, { useCallback, useEffect, useState } from 'react';
import {
  BookMarked,
  Camera,
  History,
  Loader2,
  ScanBarcode,
  Search,
} from 'lucide-react';
import { translations, type Language } from './i18n/translations';
import { SAMPLE_BOOKS } from './utils/isbn';
import { lookupBookByIsbn, type BookRecord } from './services/bookLookup';
import { BarcodeScanner } from './components/BarcodeScanner';
import { BookResultCard } from './components/BookResultCard';
import { HistoryPanel, type HistoryItem } from './components/HistoryPanel';
import { PwaInstallBanner } from './components/PwaInstallBanner';

type ActiveTab = 'lookup' | 'scanner' | 'history';

const STORAGE_LANG_KEY = 'isbn_atlas_lang';
const STORAGE_HISTORY_KEY = 'isbn_atlas_history';

function loadInitialLang(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'tr' || saved === 'en') return saved;
  } catch {
    // ignore
  }
  return 'tr';
}

function loadInitialHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialTab(): ActiveTab {
  if (typeof window === 'undefined') return 'lookup';
  const tab = new URLSearchParams(window.location.search).get('tab');
  if (tab === 'scanner' || tab === 'history') return tab;
  return 'lookup';
}

export function App() {
  const [lang, setLang] = useState<Language>(loadInitialLang);
  const [activeTab, setActiveTab] = useState<ActiveTab>(loadInitialTab);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<BookRecord | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>(loadInitialHistory);

  const t = translations[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  const performLookup = useCallback(
    async (isbnInput: string, source: 'camera' | 'manual' = 'manual') => {
      const trimmed = isbnInput.trim();
      if (!trimmed) return;

      setQuery(trimmed);
      setIsLoading(true);
      setActiveTab('lookup');

      try {
        const record = await lookupBookByIsbn(trimmed);
        setResult(record);

        if (record.anatomy.isValid && record.anatomy.isbn13) {
          const entry: HistoryItem = {
            isbn13: record.anatomy.isbn13,
            formatted13: record.anatomy.formatted13 ?? record.anatomy.isbn13,
            title: record.title ?? record.anatomy.formatted13 ?? record.anatomy.isbn13,
            publisher: record.publisher,
            edition: record.edition,
            publishDate: record.publishDate,
            source,
            timestamp: Date.now(),
          };
          setHistory((prev) => [
            entry,
            ...prev.filter((item) => item.isbn13 !== entry.isbn13),
          ].slice(0, 50));
        }
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(query, 'manual');
  };

  const handleCameraDetected = useCallback(
    (scannedIsbn: string) => {
      performLookup(scannedIsbn, 'camera');
    },
    [performLookup]
  );

  return (
    <div className="app-shell">
      {/* Top Navigation */}
      <header className="topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand"
            onClick={() => setActiveTab('lookup')}
          >
            <span className="brand-mark">
              <BookMarked size={20} />
            </span>
            <span className="brand-text">
              <span className="brand-name">{t.brandName}</span>
              <span className="brand-tag">{t.brandTagline}</span>
            </span>
          </button>

          <nav className="nav-tabs" aria-label="Main navigation">
            <button
              type="button"
              className={`nav-tab ${activeTab === 'lookup' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('lookup')}
            >
              <Search size={16} />
              <span>{t.navLookup}</span>
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'scanner' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('scanner')}
            >
              <ScanBarcode size={16} />
              <span>{t.navScanner}</span>
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'history' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              <History size={16} />
              <span>{t.navHistory}</span>
              {history.length > 0 && <span className="nav-count">{history.length}</span>}
            </button>
          </nav>

          {/* Bilingual TR / EN Switcher */}
          <div className="lang-switch" role="group" aria-label="Language switcher">
            <button
              type="button"
              className={`lang-btn ${lang === 'tr' ? 'is-active' : ''}`}
              onClick={() => setLang('tr')}
            >
              TR
            </button>
            <button
              type="button"
              className={`lang-btn ${lang === 'en' ? 'is-active' : ''}`}
              onClick={() => setLang('en')}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-container">
        <PwaInstallBanner lang={lang} />
        {activeTab === 'lookup' && (
          <>
            <section className="hero-section">
              <h1 className="hero-title">{t.heroTitle}</h1>
              <p className="hero-subtitle">{t.heroSubtitle}</p>

              <form className="search-bar" onSubmit={handleSubmit}>
                <div className="search-input-wrap">
                  <Search size={19} className="search-icon" />
                  <input
                    type="text"
                    inputMode="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="search-input"
                    aria-label={t.searchPlaceholder}
                  />
                </div>

                <div className="search-actions">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isLoading || !query.trim()}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 size={17} className="spin" />
                        {t.searching}
                      </>
                    ) : (
                      t.searchButton
                    )}
                  </button>

                  <button
                    type="button"
                    className="btn btn-accent"
                    onClick={() => setActiveTab('scanner')}
                  >
                    <Camera size={17} />
                    <span>{t.openCameraBtn}</span>
                  </button>
                </div>
              </form>

              <div className="samples-row">
                <span className="samples-label">{t.trySamples}</span>
                <div className="samples-list">
                  {SAMPLE_BOOKS.map((sample) => (
                    <button
                      key={sample.isbn}
                      type="button"
                      className="sample-chip"
                      onClick={() => performLookup(sample.isbn, 'manual')}
                    >
                      <span className="sample-name">{sample.label[lang]}</span>
                      <span className="sample-code">{sample.isbn}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {isLoading && (
              <div className="loading-card" role="status">
                <Loader2 size={28} className="spin" />
                <span>{t.searching}</span>
              </div>
            )}

            {!isLoading && result && (
              <BookResultCard record={result} lang={lang} t={t} />
            )}
          </>
        )}

        {activeTab === 'scanner' && (
          <BarcodeScanner t={t} onDetected={handleCameraDetected} />
        )}

        {activeTab === 'history' && (
          <HistoryPanel
            items={history}
            t={t}
            onSelect={(isbn13) => performLookup(isbn13, 'manual')}
            onDelete={(isbn13) =>
              setHistory((prev) => prev.filter((item) => item.isbn13 !== isbn13))
            }
            onClear={() => setHistory([])}
          />
        )}
      </main>

      <footer className="site-footer">
        <p>{t.footerNote}</p>
      </footer>
    </div>
  );
}

export default App;

import React, { useState } from 'react';
import {
  BookOpen,
  Building2,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Hash,
  Layers,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import type { Language, Translations } from '../i18n/translations';
import type { BookRecord } from '../services/bookLookup';

interface BookResultCardProps {
  record: BookRecord;
  lang: Language;
  t: Translations;
}

function localizeFormat(raw: string | null, lang: Language): string | null {
  if (!raw) return null;
  const key = raw.trim().toLowerCase();
  const map: Record<string, Record<Language, string>> = {
    paperback: { tr: 'Karton Kapak', en: 'Paperback' },
    'trade paperback': { tr: 'Karton Kapak', en: 'Trade Paperback' },
    'mass market paperback': { tr: 'Cep Boy Karton Kapak', en: 'Mass Market Paperback' },
    hardcover: { tr: 'Ciltli', en: 'Hardcover' },
    hardback: { tr: 'Ciltli', en: 'Hardcover' },
    'print book': { tr: 'Basılı Kitap', en: 'Print Book' },
    ebook: { tr: 'E-Kitap', en: 'E-Book' },
    'e-book': { tr: 'E-Kitap', en: 'E-Book' },
    audiobook: { tr: 'Sesli Kitap', en: 'Audiobook' },
  };
  if (map[key]) return map[key][lang];
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export const BookResultCard: React.FC<BookResultCardProps> = ({ record, lang, t }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { anatomy } = record;

  const handleCopy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // clipboard fallback ignored
    }
  };

  if (!anatomy.isValid) {
    return (
      <div className="result-card invalid-card" role="alert">
        <div className="invalid-icon">
          <AlertCircle size={26} />
        </div>
        <div>
          <h2 className="invalid-title">{t.invalidIsbnTitle}</h2>
          <p className="invalid-desc">{t.invalidIsbnDesc}</p>
          {anatomy.clean && (
            <code className="invalid-code">{anatomy.clean}</code>
          )}
        </div>
      </div>
    );
  }

  return (
    <article className="result-card">
      {/* Top Book Header */}
      {record.found ? (
        <div className="book-hero">
          <div className="book-cover-wrap">
            {record.coverUrl ? (
              <img
                src={record.coverUrl}
                alt={record.title ?? anatomy.isbn13 ?? 'Book cover'}
                className="book-cover"
              />
            ) : (
              <div className="book-cover-fallback">
                <BookOpen size={36} />
                <span>{anatomy.formatted13}</span>
              </div>
            )}
          </div>

          <div className="book-meta-main">
            <div className="book-badges-row">
              <span className="status-pill verified">
                <ShieldCheck size={14} />
                {t.validChecksum}
              </span>
              {record.sources.map((src) => (
                <span key={src} className="source-pill">
                  {src}
                </span>
              ))}
            </div>

            <h2 className="book-title">{record.title ?? anatomy.formatted13}</h2>
            {record.subtitle && <p className="book-subtitle">{record.subtitle}</p>}

            {record.authors.length > 0 && (
              <p className="book-authors">{record.authors.join(' · ')}</p>
            )}

            {/* Copyable ISBN Strips */}
            <div className="isbn-copy-row">
              {anatomy.isbn13 && (
                <button
                  type="button"
                  className="isbn-chip"
                  onClick={() => handleCopy(anatomy.isbn13!, 'isbn13')}
                  title={t.copyAction}
                >
                  <span className="isbn-chip-label">{t.isbn13Label}</span>
                  <span className="isbn-chip-value">{anatomy.formatted13}</span>
                  <span className="isbn-chip-icon">
                    {copiedKey === 'isbn13' ? <Check size={14} /> : <Copy size={14} />}
                  </span>
                </button>
              )}

              {anatomy.isbn10 && (
                <button
                  type="button"
                  className="isbn-chip"
                  onClick={() => handleCopy(anatomy.isbn10!, 'isbn10')}
                  title={t.copyAction}
                >
                  <span className="isbn-chip-label">{t.isbn10Label}</span>
                  <span className="isbn-chip-value">{anatomy.formatted10 ?? anatomy.isbn10}</span>
                  <span className="isbn-chip-icon">
                    {copiedKey === 'isbn10' ? <Check size={14} /> : <Copy size={14} />}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="not-found-banner">
          <div className="book-badges-row">
            <span className="status-pill verified">
              <ShieldCheck size={14} />
              {t.validChecksum}
            </span>
          </div>
          <h2 className="book-title">{t.notFoundTitle}</h2>
          <p className="not-found-desc">{t.notFoundDesc}</p>
          <p className="not-found-note">{t.anatomyOnlyNote}</p>
          <div className="isbn-copy-row">
            {anatomy.isbn13 && (
              <button
                type="button"
                className="isbn-chip"
                onClick={() => handleCopy(anatomy.isbn13!, 'isbn13')}
              >
                <span className="isbn-chip-label">{t.isbn13Label}</span>
                <span className="isbn-chip-value">{anatomy.formatted13}</span>
                <span className="isbn-chip-icon">
                  {copiedKey === 'isbn13' ? <Check size={14} /> : <Copy size={14} />}
                </span>
              </button>
            )}
            {anatomy.isbn10 && (
              <button
                type="button"
                className="isbn-chip"
                onClick={() => handleCopy(anatomy.isbn10!, 'isbn10')}
              >
                <span className="isbn-chip-label">{t.isbn10Label}</span>
                <span className="isbn-chip-value">{anatomy.formatted10 ?? anatomy.isbn10}</span>
                <span className="isbn-chip-icon">
                  {copiedKey === 'isbn10' ? <Check size={14} /> : <Copy size={14} />}
                </span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Edition & Publication Record Grid */}
      {record.found && (
        <div className="dossier-section">
          <h3 className="section-eyebrow">{t.editionSectionTitle}</h3>
          <div className="edition-grid">
            <div className="edition-cell highlight-cell">
              <span className="cell-label">
                <Layers size={14} />
                {t.editionLabel}
              </span>
              <span className="cell-value">
                {record.edition ?? t.editionUnknown}
              </span>
            </div>

            <div className="edition-cell">
              <span className="cell-label">
                <Building2 size={14} />
                {t.publisherLabel}
              </span>
              <span className="cell-value">{record.publisher ?? t.unknownValue}</span>
            </div>

            <div className="edition-cell">
              <span className="cell-label">
                <Calendar size={14} />
                {t.publishDateLabel}
              </span>
              <span className="cell-value">{record.publishDate ?? t.unknownValue}</span>
            </div>

            <div className="edition-cell">
              <span className="cell-label">
                <FileText size={14} />
                {t.pagesLabel}
              </span>
              <span className="cell-value">
                {record.pageCount ? `${record.pageCount}` : t.unknownValue}
              </span>
            </div>

            <div className="edition-cell">
              <span className="cell-label">
                <Globe size={14} />
                {t.languageLabel}
              </span>
              <span className="cell-value">{record.language ?? t.unknownValue}</span>
            </div>

            <div className="edition-cell">
              <span className="cell-label">
                <Hash size={14} />
                {t.formatLabel}
              </span>
              <span className="cell-value">
                {localizeFormat(record.physicalFormat, lang) ?? t.unknownValue}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ISBN Structural Anatomy */}
      <div className="dossier-section anatomy-section">
        <div className="anatomy-head">
          <div>
            <h3 className="section-eyebrow">{t.anatomyTitle}</h3>
            <p className="anatomy-sub">{t.anatomySubtitle}</p>
          </div>
        </div>

        <div className="anatomy-blocks">
          <div className="anatomy-block seg-gs1">
            <span className="seg-digits">{anatomy.gs1Prefix}</span>
            <span className="seg-title">{t.segmentGs1}</span>
            <span className="seg-desc">{t.gs1Bookland}</span>
          </div>

          <div className="anatomy-block seg-group">
            <span className="seg-digits">{anatomy.registrationGroupCode}</span>
            <span className="seg-title">{t.segmentGroup}</span>
            <span className="seg-desc">
              {anatomy.registrationGroupName?.[lang] ?? t.unknownValue}
            </span>
          </div>

          <div className="anatomy-block seg-pub">
            <span className="seg-digits">{anatomy.registrantAndPublication}</span>
            <span className="seg-title">{t.segmentRegistrantPub}</span>
            <span className="seg-desc">
              {record.publisher ?? anatomy.registrantAndPublication}
            </span>
          </div>

          <div className="anatomy-block seg-check">
            <span className="seg-digits">{anatomy.checkDigit}</span>
            <span className="seg-title">{t.segmentCheck}</span>
            <span className="seg-desc">{t.checkDigitNote}</span>
          </div>
        </div>
      </div>

      {/* Description & Subjects */}
      {record.description && (
        <div className="dossier-section">
          <h3 className="section-eyebrow">{t.descriptionTitle}</h3>
          <p className="book-description">{record.description}</p>
        </div>
      )}

      {record.subjects.length > 0 && (
        <div className="dossier-section">
          <h3 className="section-eyebrow">{t.subjectsTitle}</h3>
          <div className="subject-tags">
            {record.subjects.map((sub) => (
              <span key={sub} className="subject-tag">
                {sub}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* External Verification Links */}
      <div className="dossier-footer">
        <span className="footer-links-label">{t.externalLinksTitle}:</span>
        <div className="external-links">
          {record.externalLinks.googleBooks && (
            <a
              href={record.externalLinks.googleBooks}
              target="_blank"
              rel="noopener noreferrer"
              className="ext-link"
            >
              Google Books <ExternalLink size={13} />
            </a>
          )}
          {record.externalLinks.openLibrary && (
            <a
              href={record.externalLinks.openLibrary}
              target="_blank"
              rel="noopener noreferrer"
              className="ext-link"
            >
              Open Library <ExternalLink size={13} />
            </a>
          )}
          <a
            href={record.externalLinks.worldCat}
            target="_blank"
            rel="noopener noreferrer"
            className="ext-link"
          >
            WorldCat <ExternalLink size={13} />
          </a>
        </div>
      </div>
    </article>
  );
};

import React from 'react';
import { Camera, Download, History, Keyboard, Trash2 } from 'lucide-react';
import type { Translations } from '../i18n/translations';

export interface HistoryItem {
  isbn13: string;
  formatted13: string;
  title: string;
  publisher: string | null;
  edition: string | null;
  publishDate: string | null;
  source: 'camera' | 'manual';
  timestamp: number;
}

interface HistoryPanelProps {
  items: HistoryItem[];
  t: Translations;
  onSelect: (isbn13: string) => void;
  onDelete: (isbn13: string) => void;
  onClear: () => void;
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  items,
  t,
  onSelect,
  onDelete,
  onClear,
}) => {
  const handleExportCsv = () => {
    const header = ['ISBN-13', 'Title', 'Publisher', 'Edition', 'Publish Date', 'Method', 'Timestamp'];
    const rows = items.map((item) => [
      item.isbn13,
      `"${(item.title ?? '').replace(/"/g, '""')}"`,
      `"${(item.publisher ?? '').replace(/"/g, '""')}"`,
      `"${(item.edition ?? '').replace(/"/g, '""')}"`,
      `"${(item.publishDate ?? '').replace(/"/g, '""')}"`,
      item.source,
      new Date(item.timestamp).toISOString(),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadFile(csv, 'isbn-atlas-history.csv', 'text/csv;charset=utf-8;');
  };

  const handleExportJson = () => {
    downloadFile(JSON.stringify(items, null, 2), 'isbn-atlas-history.json', 'application/json');
  };

  return (
    <section className="history-card" aria-label={t.historyTitle}>
      <div className="history-header">
        <div className="history-title-wrap">
          <History size={20} />
          <h2>{t.historyTitle}</h2>
          <span className="count-pill">{items.length}</span>
        </div>

        {items.length > 0 && (
          <div className="history-actions">
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleExportCsv}>
              <Download size={14} />
              {t.exportCsv}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleExportJson}>
              <Download size={14} />
              {t.exportJson}
            </button>
            <button type="button" className="btn btn-ghost btn-sm danger-text" onClick={onClear}>
              <Trash2 size={14} />
              {t.clearHistory}
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="history-empty">
          <p className="history-empty-title">{t.historyEmpty}</p>
          <p className="history-empty-desc">{t.historyEmptyDesc}</p>
        </div>
      ) : (
        <ul className="history-list">
          {items.map((item) => (
            <li key={item.isbn13} className="history-item">
              <button
                type="button"
                className="history-item-main"
                onClick={() => onSelect(item.isbn13)}
              >
                <div className="history-item-top">
                  <span className="history-isbn">{item.formatted13}</span>
                  <span className={`method-badge ${item.source}`}>
                    {item.source === 'camera' ? <Camera size={12} /> : <Keyboard size={12} />}
                    {item.source === 'camera' ? t.scannedBadge : t.manualBadge}
                  </span>
                </div>
                <span className="history-book-title">{item.title}</span>
                <span className="history-book-meta">
                  {[item.publisher, item.edition, item.publishDate].filter(Boolean).join(' · ')}
                </span>
              </button>

              <button
                type="button"
                className="history-delete-btn"
                onClick={() => onDelete(item.isbn13)}
                aria-label={t.deleteItem}
                title={t.deleteItem}
              >
                <Trash2 size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

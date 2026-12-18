import { parseIsbn, type IsbnAnatomy } from '../utils/isbn';

export interface BookRecord {
  anatomy: IsbnAnatomy;
  found: boolean;
  title: string | null;
  subtitle: string | null;
  authors: string[];
  publisher: string | null;
  publishDate: string | null;
  edition: string | null;
  pageCount: number | null;
  language: string | null;
  physicalFormat: string | null;
  description: string | null;
  subjects: string[];
  coverUrl: string | null;
  sources: string[];
  externalLinks: {
    googleBooks?: string;
    openLibrary?: string;
    worldCat: string;
  };
}

interface GoogleBooksVolume {
  id?: string;
  volumeInfo?: {
    title?: string;
    subtitle?: string;
    authors?: string[];
    publisher?: string;
    publishedDate?: string;
    description?: string;
    pageCount?: number;
    categories?: string[];
    language?: string;
    printType?: string;
    infoLink?: string;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
      medium?: string;
      large?: string;
    };
  };
}

interface OpenLibraryBookData {
  title?: string;
  subtitle?: string;
  authors?: Array<{ name?: string }>;
  publishers?: Array<{ name?: string }>;
  publish_date?: string;
  number_of_pages?: number;
  subjects?: Array<{ name?: string }>;
  url?: string;
  notes?: string | { value?: string };
  excerpts?: Array<{ text?: string }>;
  cover?: {
    large?: string;
    medium?: string;
    small?: string;
  };
}

interface OpenLibraryEditionRaw {
  edition_name?: string;
  physical_format?: string;
  revision?: number;
  publishers?: string[];
  publish_date?: string;
  number_of_pages?: number;
  description?: string | { value?: string };
  languages?: Array<{ key?: string }>;
}

function extractEditionHint(texts: Array<string | undefined | null>): string | null {
  const patterns = [
    /(\d+\.\s*(?:basım|baskı|edition|ed\.))/i,
    /((?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|\d+(?:st|nd|rd|th))\s+(?:edition|ed\.|printing|impression))/i,
    /((?:birinci|ikinci|üçüncü|dördüncü|beşinci|yeni|gözden geçirilmiş|genişletilmiş)\s+(?:basım|baskı))/i,
    /(revised\s+edition|expanded\s+edition|anniversary\s+edition|deluxe\s+edition|special\s+edition)/i,
  ];

  for (const text of texts) {
    if (!text) continue;
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
  }
  return null;
}

function normalizeLanguageCode(code?: string | null): string | null {
  if (!code) return null;
  const clean = code.replace('/languages/', '').toLowerCase();
  const map: Record<string, string> = {
    tr: 'Türkçe (TR)',
    tur: 'Türkçe (TR)',
    en: 'English (EN)',
    eng: 'English (EN)',
    de: 'Deutsch (DE)',
    ger: 'Deutsch (DE)',
    fr: 'Français (FR)',
    fre: 'Français (FR)',
    es: 'Español (ES)',
    spa: 'Español (ES)',
    it: 'Italiano (IT)',
    ita: 'Italiano (IT)',
    ru: 'Русский (RU)',
    rus: 'Русский (RU)',
    ja: '日本語 (JA)',
    jpn: '日本語 (JA)',
    ar: 'العربية (AR)',
    ara: 'العربية (AR)',
  };
  return map[clean] ?? clean.toUpperCase();
}

async function fetchWithTimeout(url: string, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function queryGoogleBooks(isbn13: string): Promise<GoogleBooksVolume | null> {
  try {
    const res = await fetchWithTimeout(
      `https://www.googleapis.com/books/v1/volumes?q=isbn:${encodeURIComponent(isbn13)}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.items && data.items.length > 0) {
      return data.items[0] as GoogleBooksVolume;
    }
    return null;
  } catch {
    return null;
  }
}

async function queryOpenLibraryData(isbn13: string): Promise<OpenLibraryBookData | null> {
  try {
    const res = await fetchWithTimeout(
      `https://openlibrary.org/api/books?bibkeys=ISBN:${encodeURIComponent(isbn13)}&jscmd=data&format=json`
    );
    if (!res.ok) return null;
    const data = await res.json();
    return (data?.[`ISBN:${isbn13}`] as OpenLibraryBookData) ?? null;
  } catch {
    return null;
  }
}

async function queryOpenLibraryEdition(isbn13: string): Promise<OpenLibraryEditionRaw | null> {
  try {
    const res = await fetchWithTimeout(
      `https://openlibrary.org/isbn/${encodeURIComponent(isbn13)}.json`
    );
    if (!res.ok) return null;
    return (await res.json()) as OpenLibraryEditionRaw;
  } catch {
    return null;
  }
}

export async function lookupBookByIsbn(rawInput: string): Promise<BookRecord> {
  const anatomy = parseIsbn(rawInput);

  if (!anatomy.isValid || !anatomy.isbn13) {
    return {
      anatomy,
      found: false,
      title: null,
      subtitle: null,
      authors: [],
      publisher: null,
      publishDate: null,
      edition: null,
      pageCount: null,
      language: null,
      physicalFormat: null,
      description: null,
      subjects: [],
      coverUrl: null,
      sources: [],
      externalLinks: {
        worldCat: `https://search.worldcat.org/search?q=bn:${encodeURIComponent(anatomy.clean)}`,
      },
    };
  }

  const isbn13 = anatomy.isbn13;

  const [gbVolume, olData, olEdition] = await Promise.all([
    queryGoogleBooks(isbn13),
    queryOpenLibraryData(isbn13),
    queryOpenLibraryEdition(isbn13),
  ]);

  const sources: string[] = [];
  if (gbVolume?.volumeInfo) sources.push('Google Books');
  if (olData || olEdition) sources.push('Open Library');

  const found = sources.length > 0;
  const gb = gbVolume?.volumeInfo;

  const title = gb?.title ?? olData?.title ?? null;
  const subtitle = gb?.subtitle ?? olData?.subtitle ?? null;

  const authors =
    gb?.authors && gb.authors.length > 0
      ? gb.authors
      : olData?.authors?.map((a) => a.name).filter((n): n is string => Boolean(n)) ?? [];

  const publisher =
    gb?.publisher ??
    olData?.publishers?.[0]?.name ??
    olEdition?.publishers?.[0] ??
    null;

  const publishDate =
    gb?.publishedDate ?? olData?.publish_date ?? olEdition?.publish_date ?? null;

  const olNotes =
    typeof olData?.notes === 'string' ? olData.notes : olData?.notes?.value ?? null;
  const olDesc =
    typeof olEdition?.description === 'string'
      ? olEdition.description
      : olEdition?.description?.value ?? null;

  const edition =
    olEdition?.edition_name ??
    extractEditionHint([subtitle, title, olNotes, gb?.description]) ??
    (olEdition?.revision ? `Rev. ${olEdition.revision}` : null);

  const pageCount =
    gb?.pageCount ?? olData?.number_of_pages ?? olEdition?.number_of_pages ?? null;

  const language = normalizeLanguageCode(
    gb?.language ?? olEdition?.languages?.[0]?.key ?? null
  );

  const physicalFormat =
    olEdition?.physical_format ?? (gb?.printType === 'BOOK' ? 'Print Book' : gb?.printType ?? null);

  const description = gb?.description ?? olDesc ?? olNotes ?? olData?.excerpts?.[0]?.text ?? null;

  const subjectSet = new Set<string>();
  gb?.categories?.forEach((c) => subjectSet.add(c));
  olData?.subjects?.slice(0, 8).forEach((s) => {
    if (s.name) subjectSet.add(s.name);
  });

  const gbCover =
    gb?.imageLinks?.large ??
    gb?.imageLinks?.medium ??
    gb?.imageLinks?.thumbnail ??
    gb?.imageLinks?.smallThumbnail ??
    null;

  const olCover = olData?.cover?.large ?? olData?.cover?.medium ?? null;
  const coverUrl = gbCover
    ? gbCover.replace(/^http:\/\//i, 'https://').replace('&edge=curl', '')
    : olCover;

  return {
    anatomy,
    found,
    title,
    subtitle,
    authors,
    publisher,
    publishDate,
    edition,
    pageCount,
    language,
    physicalFormat,
    description,
    subjects: Array.from(subjectSet).slice(0, 8),
    coverUrl,
    sources,
    externalLinks: {
      googleBooks:
        gb?.infoLink ?? `https://books.google.com/books?vid=ISBN${encodeURIComponent(isbn13)}`,
      openLibrary:
        olData?.url ?? `https://openlibrary.org/isbn/${encodeURIComponent(isbn13)}`,
      worldCat: `https://search.worldcat.org/search?q=bn:${encodeURIComponent(isbn13)}`,
    },
  };
}

import type { Language } from '../i18n/translations';

export interface IsbnAnatomy {
  raw: string;
  clean: string;
  isValid: boolean;
  type: 'ISBN-13' | 'ISBN-10' | 'INVALID';
  isbn13: string | null;
  isbn10: string | null;
  formatted13: string | null;
  formatted10: string | null;
  gs1Prefix: string | null;
  registrationGroupCode: string | null;
  registrationGroupName: { tr: string; en: string } | null;
  registrantAndPublication: string | null;
  checkDigit: string | null;
}

interface GroupEntry {
  prefix: string;
  tr: string;
  en: string;
}

// Comprehensive ISBN-13 (978 & 979) Registration Group prefixes
const GROUP_978: GroupEntry[] = [
  { prefix: '0', tr: 'İngilizce Konuşulan Ülkeler', en: 'English-speaking area' },
  { prefix: '1', tr: 'İngilizce Konuşulan Ülkeler', en: 'English-speaking area' },
  { prefix: '2', tr: 'Fransızca Konuşulan Ülkeler', en: 'French-speaking area' },
  { prefix: '3', tr: 'Almanca Konuşulan Ülkeler', en: 'German-speaking area' },
  { prefix: '4', tr: 'Japonya', en: 'Japan' },
  { prefix: '5', tr: 'Rusya ve BDT', en: 'Russia & former USSR' },
  { prefix: '7', tr: 'Çin Halk Cumhuriyeti', en: 'China' },
  { prefix: '605', tr: 'Türkiye', en: 'Turkey (Türkiye)' },
  { prefix: '625', tr: 'Türkiye', en: 'Turkey (Türkiye)' },
  { prefix: '975', tr: 'Türkiye', en: 'Turkey (Türkiye)' },
  { prefix: '80', tr: 'Çekya ve Slovakya', en: 'Czech Republic & Slovakia' },
  { prefix: '81', tr: 'Hindistan', en: 'India' },
  { prefix: '82', tr: 'Norveç', en: 'Norway' },
  { prefix: '83', tr: 'Polonya', en: 'Poland' },
  { prefix: '84', tr: 'İspanya', en: 'Spain' },
  { prefix: '85', tr: 'Brezilya', en: 'Brazil' },
  { prefix: '86', tr: 'Sırbistan / Eski Yugoslavya', en: 'Serbia / Former Yugoslavia' },
  { prefix: '87', tr: 'Danimarka', en: 'Denmark' },
  { prefix: '88', tr: 'İtalya', en: 'Italy' },
  { prefix: '89', tr: 'Güney Kore', en: 'South Korea' },
  { prefix: '90', tr: 'Hollanda ve Belçika (Felemenkçe)', en: 'Netherlands & Flanders' },
  { prefix: '91', tr: 'İsveç', en: 'Sweden' },
  { prefix: '92', tr: 'Uluslararası Kuruluşlar (UNESCO vb.)', en: 'International Publishers (UNESCO, etc.)' },
  { prefix: '93', tr: 'Hindistan', en: 'India' },
  { prefix: '94', tr: 'Hollanda', en: 'Netherlands' },
  { prefix: '950', tr: 'Arjantin', en: 'Argentina' },
  { prefix: '951', tr: 'Finlandiya', en: 'Finland' },
  { prefix: '952', tr: 'Finlandiya', en: 'Finland' },
  { prefix: '953', tr: 'Hırvatistan', en: 'Croatia' },
  { prefix: '954', tr: 'Bulgaristan', en: 'Bulgaria' },
  { prefix: '955', tr: 'Sri Lanka', en: 'Sri Lanka' },
  { prefix: '956', tr: 'Şili', en: 'Chile' },
  { prefix: '957', tr: 'Tayvan', en: 'Taiwan' },
  { prefix: '958', tr: 'Kolombiya', en: 'Colombia' },
  { prefix: '960', tr: 'Yunanistan', en: 'Greece' },
  { prefix: '961', tr: 'Slovenya', en: 'Slovenia' },
  { prefix: '962', tr: 'Hong Kong', en: 'Hong Kong' },
  { prefix: '963', tr: 'Macaristan', en: 'Hungary' },
  { prefix: '964', tr: 'İran', en: 'Iran' },
  { prefix: '965', tr: 'İsrail', en: 'Israel' },
  { prefix: '966', tr: 'Ukrayna', en: 'Ukraine' },
  { prefix: '967', tr: 'Malezya', en: 'Malaysia' },
  { prefix: '968', tr: 'Meksika', en: 'Mexico' },
  { prefix: '969', tr: 'Pakistan', en: 'Pakistan' },
  { prefix: '970', tr: 'Meksika', en: 'Mexico' },
  { prefix: '971', tr: 'Filipinler', en: 'Philippines' },
  { prefix: '972', tr: 'Portekiz', en: 'Portugal' },
  { prefix: '973', tr: 'Romanya', en: 'Romania' },
  { prefix: '974', tr: 'Tayland', en: 'Thailand' },
  { prefix: '977', tr: 'Mısır', en: 'Egypt' },
  { prefix: '978', tr: 'Nijerya', en: 'Nigeria' },
  { prefix: '979', tr: 'Endonezya', en: 'Indonesia' },
  { prefix: '981', tr: 'Singapur', en: 'Singapore' },
  { prefix: '986', tr: 'Tayvan', en: 'Taiwan' },
  { prefix: '989', tr: 'Portekiz', en: 'Portugal' },
  { prefix: '9952', tr: 'Azerbaycan', en: 'Azerbaijan' },
  { prefix: '9963', tr: 'Kıbrıs', en: 'Cyprus' },
  { prefix: '600', tr: 'İran', en: 'Iran' },
  { prefix: '602', tr: 'Endonezya', en: 'Indonesia' },
  { prefix: '604', tr: 'Vietnam', en: 'Vietnam' },
  { prefix: '606', tr: 'Romanya', en: 'Romania' },
  { prefix: '607', tr: 'Meksika', en: 'Mexico' },
  { prefix: '618', tr: 'Yunanistan', en: 'Greece' },
  { prefix: '623', tr: 'Endonezya', en: 'Indonesia' },
];

const GROUP_979: GroupEntry[] = [
  { prefix: '8', tr: 'Amerika Birleşik Devletleri', en: 'United States' },
  { prefix: '10', tr: 'Fransa', en: 'France' },
  { prefix: '11', tr: 'Güney Kore', en: 'South Korea' },
  { prefix: '12', tr: 'İtalya', en: 'Italy' },
];

export function cleanIsbn(input: string): string {
  return input.replace(/[^0-9Xx]/g, '').toUpperCase();
}

export function isValidIsbn10(isbn10: string): boolean {
  if (!/^[0-9]{9}[0-9X]$/.test(isbn10)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += (10 - i) * parseInt(isbn10[i], 10);
  }
  const check = isbn10[9] === 'X' ? 10 : parseInt(isbn10[9], 10);
  sum += check;
  return sum % 11 === 0;
}

export function isValidIsbn13(isbn13: string): boolean {
  if (!/^(978|979)[0-9]{10}$/.test(isbn13)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = parseInt(isbn13[i], 10);
    sum += i % 2 === 0 ? digit : digit * 3;
  }
  const expected = (10 - (sum % 10)) % 10;
  return expected === parseInt(isbn13[12], 10);
}

export function isbn10To13(isbn10: string): string | null {
  if (!isValidIsbn10(isbn10)) return null;
  const base = '978' + isbn10.slice(0, 9);
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = parseInt(base[i], 10);
    sum += i % 2 === 0 ? digit : digit * 3;
  }
  const check = (10 - (sum % 10)) % 10;
  return base + String(check);
}

export function isbn13To10(isbn13: string): string | null {
  if (!isValidIsbn13(isbn13) || !isbn13.startsWith('978')) return null;
  const base = isbn13.slice(3, 12);
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += (10 - i) * parseInt(base[i], 10);
  }
  const remainder = (11 - (sum % 11)) % 11;
  const check = remainder === 10 ? 'X' : String(remainder);
  return base + check;
}

function findRegistrationGroup(gs1: string, body: string): GroupEntry | null {
  const table = gs1 === '979' ? GROUP_979 : GROUP_978;
  // Sort by longest prefix first to match accurately
  const sorted = [...table].sort((a, b) => b.prefix.length - a.prefix.length);
  for (const entry of sorted) {
    if (body.startsWith(entry.prefix)) {
      return entry;
    }
  }
  return null;
}

export function parseIsbn(input: string): IsbnAnatomy {
  const clean = cleanIsbn(input);

  if (clean.length === 13 && isValidIsbn13(clean)) {
    const gs1Prefix = clean.slice(0, 3);
    const body = clean.slice(3, 12);
    const checkDigit = clean.slice(12);
    const group = findRegistrationGroup(gs1Prefix, body);
    const groupCode = group ? group.prefix : body.slice(0, 2);
    const registrantAndPublication = body.slice(groupCode.length);
    const isbn10 = isbn13To10(clean);

    const formatted13 = `${gs1Prefix}-${groupCode}-${registrantAndPublication}-${checkDigit}`;
    const formatted10 = isbn10
      ? `${groupCode}-${isbn10.slice(groupCode.length, 9)}-${isbn10.slice(9)}`
      : null;

    return {
      raw: input,
      clean,
      isValid: true,
      type: 'ISBN-13',
      isbn13: clean,
      isbn10,
      formatted13,
      formatted10,
      gs1Prefix,
      registrationGroupCode: groupCode,
      registrationGroupName: group
        ? { tr: group.tr, en: group.en }
        : { tr: 'Diğer / Uluslararası Bölge', en: 'Other / International Region' },
      registrantAndPublication,
      checkDigit,
    };
  }

  if (clean.length === 10 && isValidIsbn10(clean)) {
    const isbn13 = isbn10To13(clean)!;
    const anatomy13 = parseIsbn(isbn13);
    return {
      ...anatomy13,
      raw: input,
      clean,
      type: 'ISBN-10',
    };
  }

  return {
    raw: input,
    clean,
    isValid: false,
    type: 'INVALID',
    isbn13: null,
    isbn10: null,
    formatted13: null,
    formatted10: null,
    gs1Prefix: null,
    registrationGroupCode: null,
    registrationGroupName: null,
    registrantAndPublication: null,
    checkDigit: null,
  };
}

export interface SampleBook {
  isbn: string;
  label: Record<Language, string>;
}

export const SAMPLE_BOOKS: SampleBook[] = [
  {
    isbn: '9789753638029',
    label: { tr: 'Kürk Mantolu Madonna', en: 'Madonna in a Fur Coat (TR)' },
  },
  {
    isbn: '9789750719387',
    label: { tr: '1984 (Can Yayınları)', en: '1984 (Turkish Ed.)' },
  },
  {
    isbn: '9780140449136',
    label: { tr: 'Suç ve Ceza (Penguin)', en: 'Crime & Punishment (Penguin)' },
  },
  {
    isbn: '9780134685991',
    label: { tr: 'Effective Java (3rd Ed.)', en: 'Effective Java (3rd Ed.)' },
  },
];

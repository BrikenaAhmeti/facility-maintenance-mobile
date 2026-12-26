import en from './en.json';
import sq from './sq.json';

export const languages = ['en', 'sq'] as const;
export type Language = (typeof languages)[number];

export const translations = { en, sq } satisfies Record<Language, typeof en>;

export const detectLanguage = (locale?: string): Language =>
  locale?.toLowerCase().split(/[-_]/)[0] === 'sq' ? 'sq' : 'en';

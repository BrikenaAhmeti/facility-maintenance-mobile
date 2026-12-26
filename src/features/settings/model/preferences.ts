import { detectLanguage, type Language } from '@/locales/translations';
import { brandThemes, defaultBrand, type BrandTheme, type ColorMode } from './theme';

export const appearanceModes = ['system', 'light', 'dark'] as const;
type AppearanceMode = (typeof appearanceModes)[number];

export type Preferences = {
  language: Language;
  appearance: AppearanceMode;
  brand: BrandTheme;
};

export const defaultPreferences = (locale?: string): Preferences => ({
  language: detectLanguage(locale),
  appearance: 'system',
  brand: defaultBrand,
});

export const decodePreferences = (stored: string | null, defaults: Preferences): Preferences => {
  if (!stored) return defaults;

  try {
    const value: unknown = JSON.parse(stored);
    if (typeof value !== 'object' || value === null) return defaults;

    const language = 'language' in value ? value.language : undefined;
    const appearance = 'appearance' in value ? value.appearance : undefined;
    const brand = 'brand' in value ? value.brand : undefined;

    return {
      language: language === 'en' || language === 'sq' ? language : defaults.language,
      appearance: appearance === 'light' || appearance === 'dark' ? appearance : 'system',
      brand:
        typeof brand === 'string' && Object.hasOwn(brandThemes, brand)
          ? (brand as BrandTheme)
          : defaults.brand,
    };
  } catch {
    return defaults;
  }
};

export const resolveColorMode = (
  preference: AppearanceMode,
  system: ColorMode | 'unspecified' | null | undefined,
): ColorMode => (preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference);

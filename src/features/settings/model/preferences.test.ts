import { decodePreferences, defaultPreferences, resolveColorMode } from './preferences';
import { brandNames, getPalette } from './theme';

it('defaults to Albanian on an Albanian device and English otherwise', () => {
  expect(defaultPreferences('sq-AL').language).toBe('sq');
  expect(defaultPreferences('fr-FR').language).toBe('en');
});

it('restores preferences and falls back independently for unknown or corrupt values', () => {
  const defaults = defaultPreferences('en-GB');
  const saved = { language: 'sq', appearance: 'dark', brand: 'midnight-and-brass' };
  expect(decodePreferences(JSON.stringify(saved), defaults)).toEqual(saved);
  expect(decodePreferences(JSON.stringify({ ...saved, brand: '__proto__' }), defaults)).toEqual({
    ...saved,
    brand: defaults.brand,
  });
  expect(decodePreferences('broken', defaults)).toEqual(defaults);
});

it('follows system mode unless the user chooses an override', () => {
  expect(resolveColorMode('system', 'dark')).toBe('dark');
  expect(resolveColorMode('system', null)).toBe('light');
  expect(resolveColorMode('light', 'dark')).toBe('light');
});

const luminance = (hex: string) => {
  const channels = [1, 3, 5].map((offset) => {
    const color = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return color <= 0.04045 ? color / 12.92 : ((color + 0.055) / 1.055) ** 2.4;
  });
  const [red = 0, green = 0, blue = 0] = channels;
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const contrast = (first: string, second: string) => {
  const values = [luminance(first), luminance(second)];
  return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
};

it.each(brandNames)('keeps text and buttons readable in both modes for %s', (brand) => {
  for (const mode of ['light', 'dark'] as const) {
    const palette = getPalette(brand, mode);
    expect(contrast(palette.text, palette.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(palette.accentText, palette.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(palette.buttonText, palette.button)).toBeGreaterThanOrEqual(4.5);
  }
});

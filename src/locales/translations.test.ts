import { translations } from './translations';

const keysFor = (source: object): string[] =>
  Object.entries(source).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null
      ? keysFor(value).map((child) => `${key}.${child}`)
      : [key],
  );

it('has the same translation keys in English and Albanian', () => {
  expect(keysFor(translations.sq).sort()).toEqual(keysFor(translations.en).sort());
});

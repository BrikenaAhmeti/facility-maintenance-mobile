export const brandThemes = {
  'olive-and-gold': {
    deep: '#384238',
    accent: '#A38D5A',
    accentText: '#72633F',
    ground: '#E9E5D9',
    darkGround: '#1D251F',
    darkSurface: '#2B352D',
    darkAccentText: '#DFCA95',
  },
  'oxblood-and-sand': {
    deep: '#3D2129',
    accent: '#D7C8A8',
    accentText: '#705A36',
    ground: '#F1E9D8',
    darkGround: '#27191D',
    darkSurface: '#39252C',
    darkAccentText: '#EBD8B3',
  },
  'midnight-and-brass': {
    deep: '#1F2A3C',
    accent: '#B8955E',
    accentText: '#715831',
    ground: '#F2EEE6',
    darkGround: '#141E2C',
    darkSurface: '#242F41',
    darkAccentText: '#E8C794',
  },
  'charcoal-and-terracotta': {
    deep: '#2D2B28',
    accent: '#B0553A',
    accentText: '#85422E',
    ground: '#F3EFE8',
    darkGround: '#231E1B',
    darkSurface: '#342B26',
    darkAccentText: '#F0B397',
  },
};

export type BrandTheme = keyof typeof brandThemes;
export type ColorMode = 'light' | 'dark';

export const brandNames = Object.keys(brandThemes) as BrandTheme[];
export const defaultBrand: BrandTheme = 'olive-and-gold';

export const getPalette = (brand: BrandTheme, mode: ColorMode) => {
  const colors = brandThemes[brand];

  return mode === 'dark'
    ? {
        background: colors.darkGround,
        surface: colors.darkSurface,
        text: colors.ground,
        accent: colors.accent,
        accentText: colors.darkAccentText,
        border: '#897F70',
        divider: '#514A42',
        button: colors.darkAccentText,
        buttonText: colors.darkGround,
        error: '#FFB4A9',
      }
    : {
        background: colors.ground,
        surface: '#FCFAF5',
        text: colors.deep,
        accent: colors.accent,
        accentText: colors.accentText,
        border: '#8B8476',
        divider: '#C9C1B1',
        button: colors.deep,
        buttonText: '#FCFAF5',
        error: '#942F28',
      };
};

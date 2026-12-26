import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { translations } from '@/locales/translations';
import {
  decodePreferences,
  defaultPreferences,
  resolveColorMode,
  type Preferences,
} from '../model/preferences';
import { getPalette } from '../model/theme';

const preferencesKey = 'domuscare:preferences';

type PreferencesContext = {
  ready: boolean;
  preferences: Preferences;
  updatePreferences: (changes: Partial<Preferences>) => void;
  copy: typeof translations.en;
  palette: ReturnType<typeof getPalette>;
  colorMode: ReturnType<typeof resolveColorMode>;
};

const Context = createContext<PreferencesContext | null>(null);

export const PreferencesProvider = ({ children }: { children: ReactNode }) => {
  const [defaults] = useState(() => defaultPreferences(getLocales()[0]?.languageTag));
  const [stored, setStored] = useState<Preferences | null>(null);
  const system = useColorScheme();
  const preferences = stored ?? defaults;
  const colorMode = resolveColorMode(preferences.appearance, system);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const value = await AsyncStorage.getItem(preferencesKey).catch(() => null);
      if (mounted) setStored(decodePreferences(value, defaults));
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [defaults]);

  useEffect(() => {
    if (stored)
      void AsyncStorage.setItem(preferencesKey, JSON.stringify(stored)).catch(() => undefined);
  }, [stored]);

  const updatePreferences = (changes: Partial<Preferences>) =>
    setStored((previous) => ({ ...(previous ?? defaults), ...changes }));

  return (
    <Context.Provider
      value={{
        ready: stored !== null,
        preferences,
        updatePreferences,
        copy: translations[preferences.language],
        palette: getPalette(preferences.brand, colorMode),
        colorMode,
      }}
    >
      {children}
    </Context.Provider>
  );
};

export const usePreferences = () => {
  const context = useContext(Context);
  if (!context) throw new Error('PreferencesProvider is missing');
  return context;
};

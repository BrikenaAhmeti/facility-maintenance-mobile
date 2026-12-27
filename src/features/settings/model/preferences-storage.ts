import AsyncStorage from '@react-native-async-storage/async-storage';
import { decodePreferences, type Preferences } from './preferences';

const preferencesKey = 'domuscare:preferences';

export const loadPreferences = async (defaults: Preferences) =>
  decodePreferences(await AsyncStorage.getItem(preferencesKey).catch(() => null), defaults);

export const savePreferences = (preferences: Preferences) =>
  AsyncStorage.setItem(preferencesKey, JSON.stringify(preferences)).catch(() => undefined);

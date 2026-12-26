import { useRouter } from 'expo-router';
import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { usePreferences } from '@/features/settings/viewmodel/preferences-provider';
import type { BrandTheme } from '@/features/settings/model/theme';
import { Action } from './action';
import { AppText } from './app-text';

export const brandImages = {
  'olive-and-gold': require('../../assets/brand/olive-and-gold.png'),
  'oxblood-and-sand': require('../../assets/brand/oxblood-and-sand.png'),
  'midnight-and-brass': require('../../assets/brand/midnight-and-brass.png'),
  'charcoal-and-terracotta': require('../../assets/brand/charcoal-and-terracotta.png'),
} satisfies Record<BrandTheme, ImageSourcePropType>;

export const BrandHeader = () => {
  const router = useRouter();
  const { copy, palette, preferences } = usePreferences();

  return (
    <View style={[styles.header, { borderBottomColor: palette.divider }]}>
      <View style={styles.brand}>
        <Image source={brandImages[preferences.brand]} style={styles.icon} accessible={false} />
        <AppText variant="brand" style={styles.name}>
          {copy.appName}
        </AppText>
      </View>
      <Action label={copy.settings} onPress={() => router.push('/settings')} />
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    minHeight: 65,
    borderBottomWidth: 1,
    paddingBottom: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9, flexShrink: 1 },
  icon: { width: 40, height: 40, borderRadius: 9 },
  name: { flexShrink: 1 },
});

import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Action } from '@/components/action';
import { AppText } from '@/components/app-text';
import { brandImages } from '@/components/brand-header';
import { Screen } from '@/components/screen';
import { getHomeHref } from '@/features/auth/model/access';
import { useSession } from '@/features/auth/viewmodel/session-provider';
import { languages } from '@/locales/translations';
import { appearanceModes } from '../model/preferences';
import { brandNames, defaultBrand } from '../model/theme';
import { usePreferences } from '../viewmodel/preferences-provider';

type OptionProps = {
  label: string;
  checked: boolean;
  onPress: () => void;
  leading?: ReactNode;
  inline?: boolean;
  language?: string;
};

const Option = ({ label, checked, onPress, leading, inline, language }: OptionProps) => {
  const { palette, preferences } = usePreferences();
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityLanguage={language ?? preferences.language}
      accessibilityState={{ checked }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        inline && styles.inlineOption,
        {
          borderColor: checked || focused ? palette.accentText : palette.border,
          backgroundColor: palette.surface,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      {leading}
      <AppText
        variant="label"
        accessibilityLanguage={language ?? preferences.language}
        style={styles.optionLabel}
      >
        {label}
      </AppText>
      <View style={[styles.radio, { borderColor: checked ? palette.accentText : palette.border }]}>
        {checked && <View style={[styles.selected, { backgroundColor: palette.accentText }]} />}
      </View>
    </Pressable>
  );
};

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <View style={styles.section}>
    <AppText variant="section" accessibilityRole="header">
      {title}
    </AppText>
    <View accessibilityRole="radiogroup" style={styles.options}>
      {children}
    </View>
  </View>
);

export const SettingsScreen = () => {
  const router = useRouter();
  const { user } = useSession();
  const { copy, preferences, updatePreferences } = usePreferences();

  const back = () => {
    if (router.canGoBack()) router.back();
    else router.replace(getHomeHref(user?.role));
  };

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.back}>
          <Action kind="quiet" label={copy.back} onPress={back} />
        </View>
        <AppText variant="title" accessibilityRole="header">
          {copy.settings}
        </AppText>
      </View>
      <Section title={copy.language.title}>
        <View style={styles.inline}>
          {languages.map((language) => (
            <Option
              key={language}
              inline
              label={copy.language[language]}
              language={language}
              checked={preferences.language === language}
              onPress={() => updatePreferences({ language })}
            />
          ))}
        </View>
      </Section>
      <Section title={copy.appearance.title}>
        <View style={styles.inline}>
          {appearanceModes.map((appearance) => (
            <Option
              key={appearance}
              inline
              label={copy.appearance[appearance]}
              checked={preferences.appearance === appearance}
              onPress={() => updatePreferences({ appearance })}
            />
          ))}
        </View>
      </Section>
      <Section title={copy.brand.title}>
        {brandNames.map((brand) => (
          <Option
            key={brand}
            label={copy.brand[brand]}
            leading={
              <Image source={brandImages[brand]} style={styles.preview} accessible={false} />
            }
            checked={preferences.brand === brand}
            onPress={() => updatePreferences({ brand })}
          />
        ))}
      </Section>
      <Action
        label={copy.brand.reset}
        onPress={() => updatePreferences({ brand: defaultBrand, appearance: 'system' })}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: { gap: 2 },
  back: { alignSelf: 'flex-start', marginLeft: -9 },
  section: { gap: 8 },
  options: { gap: 7 },
  inline: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  option: {
    minHeight: 50,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1.5,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  inlineOption: { flexGrow: 1 },
  optionLabel: { flexGrow: 1, flexShrink: 1 },
  radio: {
    width: 17,
    height: 17,
    borderRadius: 9,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selected: { width: 8, height: 8, borderRadius: 4 },
  preview: { width: 34, height: 34, borderRadius: 6 },
});

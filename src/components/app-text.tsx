import { StyleSheet, Text, type TextProps } from 'react-native';
import { usePreferences } from '@/features/settings/viewmodel/preferences-provider';

const styles = StyleSheet.create({
  title: { fontFamily: 'EBGaramond', fontSize: 44, lineHeight: 48 },
  section: { fontFamily: 'EBGaramond', fontSize: 26, lineHeight: 30 },
  brand: { fontFamily: 'EBGaramond', fontSize: 29, lineHeight: 34 },
  body: { fontFamily: 'SourceSans', fontSize: 17, lineHeight: 24 },
  label: { fontFamily: 'SourceSansSemibold', fontSize: 16, lineHeight: 21 },
  small: { fontFamily: 'SourceSans', fontSize: 15, lineHeight: 20 },
});

type AppTextProps = TextProps & { variant?: keyof typeof styles };

export const AppText = ({ variant = 'body', style, ...props }: AppTextProps) => {
  const { palette, preferences } = usePreferences();
  return (
    <Text
      accessibilityLanguage={preferences.language}
      style={[{ color: palette.text }, styles[variant], style]}
      {...props}
    />
  );
};

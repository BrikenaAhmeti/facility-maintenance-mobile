import { useState } from 'react';
import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';
import { usePreferences } from '@/features/settings/viewmodel/preferences-provider';
import { AppText } from './app-text';

type ActionProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  kind?: 'primary' | 'outline' | 'quiet';
};

export const Action = ({
  label,
  kind = 'outline',
  disabled,
  accessibilityState,
  ...props
}: ActionProps) => {
  const { palette, preferences } = usePreferences();
  const [focused, setFocused] = useState(false);
  const primary = kind === 'primary';
  const border = kind === 'quiet' ? 'transparent' : primary ? palette.button : palette.border;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLanguage={preferences.language}
      accessibilityLabel={label}
      {...props}
      disabled={disabled}
      accessibilityState={{ disabled: Boolean(disabled), ...accessibilityState }}
      onFocus={(event) => {
        setFocused(true);
        props.onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        props.onBlur?.(event);
      }}
      style={({ pressed }) => [
        styles.frame,
        { borderColor: focused ? palette.accentText : 'transparent' },
        (pressed || disabled) && styles.faded,
      ]}
    >
      <View
        style={[
          styles.button,
          {
            backgroundColor: primary ? palette.button : 'transparent',
            borderColor: border,
            paddingHorizontal: kind === 'quiet' ? 8 : 14,
          },
        ]}
      >
        <AppText variant="label" style={{ color: primary ? palette.buttonText : palette.text }}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  frame: { borderWidth: 2, borderRadius: 12 },
  button: {
    minHeight: 46,
    minWidth: 44,
    paddingVertical: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 9,
  },
  faded: { opacity: 0.65 },
});

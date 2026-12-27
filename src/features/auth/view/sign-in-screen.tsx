import { useRef, useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { Action } from '@/components/action';
import { AppText } from '@/components/app-text';
import { BrandHeader } from '@/components/brand-header';
import { Screen } from '@/components/screen';
import { usePreferences } from '@/features/settings/viewmodel/preferences-provider';
import { useSignIn } from '../viewmodel/use-sign-in';

type FieldProps = TextInputProps & {
  label: string;
  error?: string;
  inputRef?: Ref<ComponentRef<typeof TextInput>>;
  trailing?: ReactNode;
};

const Field = ({ label, error, inputRef, trailing, ...props }: FieldProps) => {
  const [focused, setFocused] = useState(false);
  const { palette, preferences } = usePreferences();

  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <View
        style={[
          styles.inputRow,
          {
            borderColor: error ? palette.error : focused ? palette.accentText : palette.border,
            backgroundColor: palette.surface,
          },
        ]}
      >
        <TextInput
          {...props}
          ref={inputRef}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel={label}
          accessibilityLanguage={preferences.language}
          accessibilityHint={error}
          selectionColor={palette.accentText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, { color: palette.text }]}
        />
        {trailing}
      </View>
      {error && (
        <AppText variant="small" accessibilityRole="alert" style={{ color: palette.error }}>
          {error}
        </AppText>
      )}
    </View>
  );
};

export const SignInScreen = () => {
  const { copy, palette } = usePreferences();
  const form = useSignIn();
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);
  const auth = copy.auth;
  const retry = form.issue === 'network' || form.issue === 'timeout';
  const submitLabel = retry ? copy.retry : auth.title;

  return (
    <Screen>
      <BrandHeader />
      <View style={styles.intro}>
        <View style={[styles.accent, { backgroundColor: palette.accent }]} />
        <AppText variant="title" accessibilityRole="header">
          {auth.title}
        </AppText>
        <AppText>{auth.description}</AppText>
      </View>
      <View
        style={[styles.form, { backgroundColor: palette.surface, borderColor: palette.divider }]}
      >
        <Field
          label={auth.email}
          error={form.invalidEmail ? auth.errors.email : undefined}
          value={form.email}
          onChangeText={form.setEmail}
          inputMode="email"
          autoComplete="email"
          textContentType="username"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordInput.current?.focus()}
          editable={!form.busy}
        />
        <Field
          label={auth.password}
          error={form.emptyPassword ? auth.errors.password : undefined}
          value={form.password}
          onChangeText={form.setPassword}
          inputRef={passwordInput}
          autoComplete="current-password"
          textContentType="password"
          secureTextEntry={!form.showPassword}
          returnKeyType="go"
          onSubmitEditing={() => void form.submit()}
          editable={!form.busy}
          trailing={
            <Action
              kind="quiet"
              label={form.showPassword ? auth.hidePassword : auth.showPassword}
              accessibilityLabel={
                form.showPassword ? auth.hidePasswordLabel : auth.showPasswordLabel
              }
              onPress={form.togglePassword}
            />
          }
        />
        {form.issue && (
          <AppText
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            style={{ color: palette.error }}
          >
            {auth.errors[form.issue]}
          </AppText>
        )}
        <Action
          kind="primary"
          label={form.busy ? auth.signingIn : submitLabel}
          disabled={form.busy}
          accessibilityState={{ busy: form.busy }}
          onPress={() => void form.submit()}
        />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  intro: { gap: 6 },
  accent: { width: 32, height: 3, borderRadius: 2, marginBottom: 4 },
  form: { gap: 14, padding: 16, borderWidth: 1, borderRadius: 16 },
  field: { gap: 5 },
  inputRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 4,
  },
  input: {
    flex: 1,
    minHeight: 50,
    minWidth: 0,
    paddingHorizontal: 8,
    fontFamily: 'SourceSans',
    fontSize: 18,
  },
});

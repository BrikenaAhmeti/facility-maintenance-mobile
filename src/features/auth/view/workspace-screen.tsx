import { StyleSheet, View } from 'react-native';
import { Action } from '@/components/action';
import { AppText } from '@/components/app-text';
import { BrandHeader } from '@/components/brand-header';
import { Screen } from '@/components/screen';
import { usePreferences } from '@/features/settings/viewmodel/preferences-provider';
import { getWorkspace } from '../model/access';
import { useSession } from '../viewmodel/session-provider';

export const WorkspaceScreen = () => {
  const { user, signOut, profileIssue, refreshingProfile, retryProfile } = useSession();
  const { copy, palette } = usePreferences();
  if (!user) return null;

  return (
    <Screen>
      <BrandHeader />
      <AppText variant="title" accessibilityRole="header">
        {copy.workspace[getWorkspace(user.role)]}
      </AppText>
      <View
        style={[styles.account, { backgroundColor: palette.surface, borderColor: palette.divider }]}
      >
        <AppText variant="label" style={{ color: palette.accentText }}>
          {copy.workspace.account}
        </AppText>
        <AppText variant="section">{user.fullName}</AppText>
        <AppText>{user.email}</AppText>
        <AppText variant="small" style={{ color: palette.accentText }}>
          {copy.roles[user.role]}
        </AppText>
      </View>
      {profileIssue && (
        <View>
          <AppText
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            style={{ color: palette.error }}
          >
            {profileIssue === 'unavailable'
              ? copy.workspace.profileUnavailable
              : copy.auth.errors[profileIssue]}
          </AppText>
          <Action
            label={refreshingProfile ? copy.retrying : copy.retry}
            disabled={refreshingProfile}
            accessibilityState={{ busy: refreshingProfile }}
            onPress={retryProfile}
          />
        </View>
      )}
      <Action label={copy.auth.signOut} onPress={signOut} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  account: { gap: 4, padding: 16, borderWidth: 1, borderRadius: 16 },
});

import { useRouter } from 'expo-router';
import { Action } from '@/components/action';
import { AppText } from '@/components/app-text';
import { BrandHeader } from '@/components/brand-header';
import { Screen } from '@/components/screen';
import { getHomeHref } from '@/features/auth/model/access';
import { useSession } from '@/features/auth/viewmodel/session-provider';
import { usePreferences } from '@/features/settings/viewmodel/preferences-provider';

const NotFound = () => {
  const router = useRouter();
  const { user } = useSession();
  const { copy } = usePreferences();

  return (
    <Screen>
      <BrandHeader />
      <AppText variant="title" accessibilityRole="header">
        {copy.notFound.title}
      </AppText>
      <Action
        kind="primary"
        label={copy.notFound.continue}
        onPress={() => router.replace(getHomeHref(user?.role))}
      />
    </Screen>
  );
};

export default NotFound;

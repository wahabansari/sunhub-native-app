import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuRow } from '@/components/account/account-parts';
import type { IconName } from '@/components/icons/icon';
import { ListingHeader } from '@/components/listing/listing-header';
import { INFO_GROUPS, type InfoPage } from '@/constants/info-pages';
import { useGoBack } from '@/hooks/use-go-back';
import { openSunhubPage } from '@/utils/web-pages';

const ICONS: Record<string, IconName> = {
  faq: 'chat',
  contact: 'phone',
  'how-to-buy': 'cart',
  'how-to-sell': 'trend',
  about: 'sun',
  events: 'star',
  'privacy-policy': 'shield',
  'privacy-notice': 'shield',
  'do-not-sell': 'lock',
};

/** Help, company and legal pages. Long legal text opens on the website so it is always current. */
export function InfoHubScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const insets = useSafeAreaInsets();

  const open = (page: InfoPage) => {
    if (page.route) router.push(page.route);
    else if (page.webPath) void openSunhubPage(page.webPath);
  };

  return (
    <View className="flex-1 bg-white">
      <ListingHeader title="Help & information" onBack={goBack} />
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 22, paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {INFO_GROUPS.map((group) => (
          <View key={group.title}>
            <Text className="pb-[2px] font-inter-semibold text-[12px] uppercase tracking-[0.6px] text-muted">
              {group.title}
            </Text>
            {group.pages.map((page) => (
              <MenuRow
                key={page.id}
                icon={ICONS[page.id] ?? 'doc'}
                label={page.title}
                hint={page.hint}
                onPress={() => open(page)}
              />
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

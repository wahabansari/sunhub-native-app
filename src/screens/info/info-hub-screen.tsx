import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuRow } from '@/components/account/account-parts';
import type { IconName } from '@/components/icons/icon';
import { ListingHeader } from '@/components/listing/listing-header';
import { INFO_GROUPS } from '@/constants/info-pages';
import { useGoBack } from '@/hooks/use-go-back';

const ICONS: Record<string, IconName> = {
  stores: 'building',
  exclusive: 'star',
  videos: 'sun',
  calculator: 'layers',
  'custom-order': 'cart',
  'rv-quote': 'sun',
  advertise: 'trend',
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

/** Everything outside shopping and the account: discovery pages, request forms, help and legal. */
export function InfoHubScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-white">
      <ListingHeader title="Explore & help" onBack={goBack} />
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
                onPress={() => router.push(page.href)}
              />
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

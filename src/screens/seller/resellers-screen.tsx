import { useRouter } from 'expo-router';
import { Pressable, Text } from 'react-native';

import { InfoCard } from '@/components/account/account-parts';
import { PagedList } from '@/components/account/paged-list';
import { useResellers } from '@/hooks/use-resellers';
import { AccountPage } from '@/screens/account/account-page';
import type { Reseller } from '@/types/reseller';

function ResellerRow({ reseller, onOpen }: { reseller: Reseller; onOpen: () => void }) {
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={`Open ${reseller.company}`}
    >
      <InfoCard>
        <Text className="font-poppins-semibold text-[15px] text-ink">{reseller.company}</Text>
        {reseller.contactName ? (
          <Text className="font-inter text-[13px] text-ink-soft">{reseller.contactName}</Text>
        ) : null}
        {reseller.email ? (
          <Text className="font-inter text-[13px] text-muted" numberOfLines={1}>
            {reseller.email}
          </Text>
        ) : null}
        <Text className="font-inter-medium text-[12.5px] text-primary">Manage locations</Text>
      </InfoCard>
    </Pressable>
  );
}

/** Seller: the custom order fulfillment services they work with. */
export function ResellersScreen() {
  const router = useRouter();
  const resellers = useResellers();
  const open = (id: string) => router.push({ pathname: '/account/resellers/[id]', params: { id } });

  return (
    <AccountPage
      title="Fulfillment services"
      role="seller"
      actions={[{ icon: 'plus', label: 'Add fulfillment service', onPress: () => open('new') }]}
    >
      <PagedList
        data={resellers.items}
        keyOf={(item) => item.id}
        renderItem={(item) => <ResellerRow reseller={item} onOpen={() => open(item.id)} />}
        summary={resellers.items.length ? `${resellers.items.length} services` : undefined}
        isLoading={resellers.isLoading}
        isRefreshing={resellers.isRefreshing}
        isLoadingMore={false}
        error={resellers.error}
        emptyTitle="No fulfillment services yet"
        emptyMessage="Add a service to ship custom orders from your own locations."
        onLoadMore={() => undefined}
        onRefresh={resellers.refresh}
      />
    </AccountPage>
  );
}

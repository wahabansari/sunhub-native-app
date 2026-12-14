import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { InfoCard, StatusChip } from '@/components/account/account-parts';
import { PagedList } from '@/components/account/paged-list';
import { Icon } from '@/components/icons/icon';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useSellerDeals, useSetDealStatus } from '@/hooks/use-seller';
import { AccountPage } from '@/screens/account/account-page';
import { colors } from '@/theme/tokens';
import type { SellerDeal } from '@/types/seller';
import { formatDate } from '@/utils/dates';
import { formatMoney, formatPerWatt } from '@/utils/home-format';

const SEARCH_DELAY_MS = 400;

function DealCard({ deal }: { deal: SellerDeal }) {
  const router = useRouter();
  const setStatus = useSetDealStatus();
  const active = deal.status.toLowerCase() === 'active';

  return (
    <InfoCard>
      <View className="flex-row items-start justify-between gap-[8px]">
        <Text className="flex-1 font-poppins-medium text-[13.5px] text-ink" numberOfLines={2}>
          {deal.title}
        </Text>
        <StatusChip status={deal.status} />
      </View>
      <View className="flex-row items-center justify-between">
        <Text className="font-inter text-[12px] text-muted">
          {formatDate(deal.updatedAt ?? deal.createdAt)} · {deal.offerCount}{' '}
          {deal.offerCount === 1 ? 'offer' : 'offers'}
        </Text>
        {deal.price ? (
          <Text className="font-inter-bold text-[14px] text-ink">
            {deal.perWatt ? `${formatPerWatt(deal.price)}/W` : formatMoney(deal.price)}
          </Text>
        ) : null}
      </View>
      <View className="flex-row items-center gap-[20px] pt-[4px]">
        <Pressable
          onPress={() => router.push(`/deals/${deal.listingId}`)}
          hitSlop={8}
          accessibilityRole="button"
        >
          <Text className="font-poppins-medium text-[13px] text-ink-soft">View deal</Text>
        </Pressable>
        <Pressable
          onPress={() =>
            setStatus.mutate({ listingId: deal.listingId, status: active ? 'Inactive' : 'Active' })
          }
          disabled={setStatus.isPending}
          hitSlop={8}
          accessibilityRole="button"
        >
          <Text className="font-poppins-semibold text-[13px] text-primary">
            {setStatus.isPending ? 'Updating…' : active ? 'Deactivate' : 'Activate'}
          </Text>
        </Pressable>
      </View>
    </InfoCard>
  );
}

/** Seller: the negotiable deals this account listed, with a switch to activate or deactivate each. */
export function SellerDealsScreen() {
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);
  const deals = useSellerDeals(search);

  return (
    <AccountPage title="Trader listings" role="seller">
      <View className="mx-md my-sm h-11 flex-row items-center gap-sm rounded-full bg-chip px-[14px]">
        <Icon name="search" size={16} color={colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search your deals"
          placeholderTextColor={colors.faint}
          autoCorrect={false}
          accessibilityLabel="Search your deals"
          className="flex-1 font-inter text-[14px] text-ink"
        />
      </View>
      <PagedList
        data={deals.items}
        keyOf={(deal) => deal.listingId}
        renderItem={(deal) => <DealCard deal={deal} />}
        isLoading={deals.isLoading}
        isRefreshing={deals.isRefreshing}
        isLoadingMore={deals.isLoadingMore}
        error={deals.error}
        emptyTitle={search ? 'No matching deals' : 'No deals yet'}
        emptyMessage={
          search ? 'Try a different search.' : 'Deals you list on the trader platform show up here.'
        }
        onLoadMore={deals.loadMore}
        onRefresh={deals.refresh}
      />
    </AccountPage>
  );
}

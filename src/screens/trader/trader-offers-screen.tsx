import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { InfoCard, StatusChip } from '@/components/account/account-parts';
import { PagedList } from '@/components/account/paged-list';
import { useTraderOffers } from '@/hooks/use-trader';
import { AccountPage } from '@/screens/account/account-page';
import type { OfferListKind } from '@/services/trader/trader-service';
import type { TraderOffer, TraderRole } from '@/types/trader';
import { formatDate } from '@/utils/dates';
import { formatMoney, formatPerWatt } from '@/utils/home-format';

const BUYER_TABS: { kind: OfferListKind; label: string }[] = [
  { kind: 'bids', label: 'My bids' },
  { kind: 'contract', label: 'Purchases' },
];
const SELLER_TABS: { kind: OfferListKind; label: string }[] = [
  { kind: 'bids', label: 'Offers' },
  { kind: 'contract', label: 'Contracts' },
];

function OfferCard({ offer, role }: { offer: TraderOffer; role: TraderRole }) {
  const router = useRouter();

  return (
    <InfoCard>
      <View className="flex-row items-start justify-between gap-[8px]">
        <Text className="flex-1 font-poppins-medium text-[13.5px] text-ink" numberOfLines={2}>
          {offer.title}
        </Text>
        <StatusChip status={offer.status} />
      </View>
      <View className="flex-row items-center justify-between">
        <Text className="font-inter text-[12px] text-muted">{formatDate(offer.updatedAt)}</Text>
        {offer.price ? (
          <Text className="font-inter-bold text-[14px] text-ink">
            {offer.perWatt ? `${formatPerWatt(offer.price)}/W` : formatMoney(offer.price)}
          </Text>
        ) : null}
      </View>
      {offer.reason ? (
        <Text className="font-inter text-[12.5px] text-ink-soft">{offer.reason}</Text>
      ) : null}
      <View className="flex-row items-center gap-[20px] pt-[4px]">
        {offer.offerId ? (
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/chat/[offerId]',
                params: { offerId: offer.offerId as string, role },
              })
            }
            hitSlop={8}
            accessibilityRole="button"
          >
            <Text className="font-poppins-semibold text-[13px] text-primary">Open chat</Text>
          </Pressable>
        ) : null}
        <Pressable
          onPress={() => router.push(`/deals/${offer.listingId}`)}
          hitSlop={8}
          accessibilityRole="button"
        >
          <Text className="font-poppins-medium text-[13px] text-ink-soft">View deal</Text>
        </Pressable>
      </View>
    </InfoCard>
  );
}

/** Buyer: bids placed on negotiable deals and the deals that became purchases. */
export function TraderOffersScreen({ role = 'buyer' }: { role?: TraderRole }) {
  const [kind, setKind] = useState<OfferListKind>('bids');
  const offers = useTraderOffers(kind, role);

  return (
    <AccountPage title={role === 'seller' ? 'Offers received' : 'Trader deals'} role={role}>
      <View className="flex-row gap-[4px] bg-white px-md py-sm">
        <View className="flex-1 flex-row gap-[4px] rounded-full bg-chip p-[3px]">
          {(role === 'seller' ? SELLER_TABS : BUYER_TABS).map((tab) => {
            const selected = tab.kind === kind;
            return (
              <Pressable
                key={tab.kind}
                onPress={() => setKind(tab.kind)}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                className={`h-[34px] flex-1 items-center justify-center rounded-full border ${
                  selected ? 'border-primary bg-primary-light' : 'border-transparent'
                }`}
              >
                <Text
                  className={`font-poppins-medium text-[12.5px] ${selected ? 'text-primary' : 'text-ink-soft'}`}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <PagedList
        key={kind}
        data={offers.items}
        keyOf={(offer) => `${offer.offerId ?? 'deal'}-${offer.listingId}`}
        renderItem={(offer) => <OfferCard offer={offer} role={role} />}
        isLoading={offers.isLoading}
        isRefreshing={offers.isRefreshing}
        isLoadingMore={offers.isLoadingMore}
        error={offers.error}
        emptyTitle={
          role === 'seller'
            ? kind === 'bids'
              ? 'No offers yet'
              : 'No contracts yet'
            : kind === 'bids'
              ? 'No bids yet'
              : 'No purchases yet'
        }
        emptyMessage={
          role === 'seller'
            ? 'Offers buyers make on your deals will show up here.'
            : kind === 'bids'
              ? 'Start a chat on a negotiable deal and it will show up here.'
              : 'Deals you buy through a negotiated contract will show up here.'
        }
        onLoadMore={offers.loadMore}
        onRefresh={offers.refresh}
      />
    </AccountPage>
  );
}

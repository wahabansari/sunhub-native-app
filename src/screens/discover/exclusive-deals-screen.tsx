import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { PagedList } from '@/components/account/paged-list';
import { DealGridCard } from '@/components/catalog/deal-grid-card';
import { ChoiceChips } from '@/components/forms/choice-chips';
import { ListingHeader } from '@/components/listing/listing-header';
import { useExclusiveDeals } from '@/hooks/use-discover';
import { useGoBack } from '@/hooks/use-go-back';

const TYPES = [
  { value: 'panels', label: 'Panels' },
  { value: 'inverters', label: 'Inverters' },
  { value: 'batteries', label: 'Batteries' },
  { value: 'other_components', label: 'Other components' },
];

/** Hand-picked deals from the trader market, by equipment type. */
export function ExclusiveDealsScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const [type, setType] = useState('panels');
  const deals = useExclusiveDeals(type);

  return (
    <View className="flex-1 bg-white">
      <ListingHeader title="Exclusive deals" onBack={goBack} />
      <View className="px-md pt-[10px]">
        <ChoiceChips
          label=""
          options={TYPES.map((entry) => entry.label)}
          selected={TYPES.find((entry) => entry.value === type)?.label ?? ''}
          onToggle={(label) => {
            const next = TYPES.find((entry) => entry.label === label);
            if (next) setType(next.value);
          }}
        />
      </View>
      <PagedList
        data={deals.deals}
        keyOf={(deal) => deal.id}
        renderItem={(deal) => (
          <DealGridCard deal={deal} onPress={() => router.push(`/deals/${deal.id}`)} />
        )}
        isLoading={deals.isLoading}
        isRefreshing={deals.isRefreshing}
        isLoadingMore={false}
        error={deals.error}
        emptyTitle="No exclusive deals right now"
        emptyMessage="Check back soon, or try another equipment type."
        onLoadMore={() => undefined}
        onRefresh={deals.refresh}
      />
    </View>
  );
}

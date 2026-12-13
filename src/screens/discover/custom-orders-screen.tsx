import { useState } from 'react';
import { Text, View } from 'react-native';

import { InfoCard, StatusChip } from '@/components/account/account-parts';
import { PagedList } from '@/components/account/paged-list';
import { TextField } from '@/components/forms/text-field';
import { ListingHeader } from '@/components/listing/listing-header';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useCustomOrders } from '@/hooks/use-discover';
import { useGoBack } from '@/hooks/use-go-back';
import type { CustomOrderSummary } from '@/types/discover';
import { formatDate } from '@/utils/dates';

function OrderCard({ order }: { order: CustomOrderSummary }) {
  return (
    <InfoCard>
      <View className="flex-row items-start justify-between gap-[8px]">
        <Text className="flex-1 font-poppins-semibold text-[14.5px] text-ink">{order.title}</Text>
        <StatusChip status={order.status} />
      </View>
      <Text className="font-inter text-[12px] text-muted">
        {[order.location, formatDate(order.date)].filter(Boolean).join(' · ')}
      </Text>
      {order.lines.map((line, index) => (
        <Text key={`${line.name}-${index}`} className="font-inter text-[13px] text-ink-soft">
          {line.qty ? `${line.qty} × ` : ''}
          {line.name}
        </Text>
      ))}
    </InfoCard>
  );
}

/** Custom orders other customers asked for, without anyone's contact details. */
export function CustomOrdersScreen() {
  const goBack = useGoBack();
  const [search, setSearch] = useState('');
  const orders = useCustomOrders(useDebouncedValue(search, 350));

  return (
    <View className="flex-1 bg-white">
      <ListingHeader title="Custom orders" onBack={goBack} />
      <View className="px-md pt-[10px]">
        <TextField
          label="Search"
          icon="search"
          value={search}
          onChangeText={setSearch}
          placeholder="Order title"
          autoCorrect={false}
        />
      </View>
      <PagedList
        data={orders.items}
        keyOf={(order) => order.id}
        renderItem={(order) => <OrderCard order={order} />}
        isLoading={orders.isLoading}
        isRefreshing={orders.isRefreshing}
        isLoadingMore={orders.isLoadingMore}
        error={orders.error}
        emptyTitle="No custom orders"
        emptyMessage="Orders customers request will show up here."
        onLoadMore={orders.loadMore}
        onRefresh={orders.refresh}
      />
    </View>
  );
}

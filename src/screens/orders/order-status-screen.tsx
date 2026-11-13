import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InfoCard, StatusChip } from '@/components/account/account-parts';
import { ProductImage } from '@/components/catalog/product-image';
import { FormBanner } from '@/components/forms/form-banner';
import { SubmitButton } from '@/components/forms/submit-button';
import { TextField } from '@/components/forms/text-field';
import { ListingHeader } from '@/components/listing/listing-header';
import { toUserMessage } from '@/errors';
import { useGoBack } from '@/hooks/use-go-back';
import { trackOrder } from '@/services/orders/order-tracking';
import type { TrackedItem, TrackedOrder } from '@/types/account';
import { formatDate } from '@/utils/dates';

function ItemRow({ item }: { item: TrackedItem }) {
  return (
    <InfoCard>
      <View className="flex-row gap-[12px]">
        <View
          className="h-[64px] w-[64px] overflow-hidden rounded-[12px] bg-chip"
          style={{ isolation: 'isolate' }}
        >
          <ProductImage uri={item.imageUrl} label={item.name} inset={{ top: 4, x: 4, bottom: 4 }} />
        </View>
        <View className="flex-1 gap-[4px]">
          <Text className="font-poppins-medium text-[13.5px] text-ink" numberOfLines={2}>
            {item.name}
          </Text>
          <Text className="font-inter text-[12px] text-muted" numberOfLines={1}>
            {[item.brand, item.condition, `Qty ${item.qty}`].filter(Boolean).join(' · ')}
          </Text>
          <StatusChip status={item.status} />
        </View>
      </View>
      {item.trackingUrl ? (
        <View className="gap-[8px] pt-[6px]">
          {item.trackingNumber ? (
            <Text selectable className="font-inter text-[12.5px] text-ink-soft">
              Tracking # {item.trackingNumber}
            </Text>
          ) : null}
          <SubmitButton
            label="Track shipment"
            variant="outline"
            onPress={() => void Linking.openURL(item.trackingUrl as string)}
          />
        </View>
      ) : null}
    </InfoCard>
  );
}

function Result({ order }: { order: TrackedOrder }) {
  return (
    <View className="gap-[12px]">
      <View>
        <Text className="font-poppins-semibold text-[17px] text-ink">Order #{order.number}</Text>
        {order.date ? (
          <Text className="font-inter text-[12.5px] text-muted">{formatDate(order.date)}</Text>
        ) : null}
      </View>
      {order.items.map((item, index) => (
        <ItemRow key={`${item.name}-${index}`} item={item} />
      ))}
    </View>
  );
}

/** Look up an order's status and shipment tracking by its number; works without signing in. */
export function OrderStatusScreen() {
  const goBack = useGoBack();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ number?: string }>();
  const initial = typeof params.number === 'string' ? params.number : '';
  const [number, setNumber] = useState(initial);
  const lookup = useMutation({ mutationFn: (value: string) => trackOrder(value) });
  const autoRan = useRef(false);

  // Arriving from an order in the buyer's history looks it up straight away.
  useEffect(() => {
    if (initial && !autoRan.current) {
      autoRan.current = true;
      lookup.mutate(initial);
    }
  }, [initial, lookup]);

  return (
    <View className="flex-1 bg-white">
      <ListingHeader title="Track an order" onBack={goBack} />
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, gap: 18, paddingBottom: insets.bottom + 24 }}
      >
        <TextField
          label="Order number"
          icon="doc"
          required
          value={number}
          onChangeText={setNumber}
          placeholder="Enter your order number"
          autoCapitalize="characters"
          returnKeyType="search"
          onSubmitEditing={() => lookup.mutate(number)}
        />
        <SubmitButton
          label="Track order"
          onPress={() => lookup.mutate(number)}
          isLoading={lookup.isPending}
        />
        {lookup.error ? <FormBanner tone="error" message={toUserMessage(lookup.error)} /> : null}
        {lookup.data ? <Result order={lookup.data} /> : null}
      </ScrollView>
    </View>
  );
}

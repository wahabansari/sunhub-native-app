import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { SubmitButton } from '@/components/forms/submit-button';
import { TextField } from '@/components/forms/text-field';
import { Icon } from '@/components/icons/icon';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { searchProducts } from '@/services/catalog/product-service';
import { colors } from '@/theme/tokens';
import type { CustomOrderItemInput } from '@/types/discover';

const MIN_SEARCH = 3;
const SUGGESTIONS = 4;

type Props = {
  items: CustomOrderItemInput[];
  onChange: (items: CustomOrderItemInput[]) => void;
  error?: string;
};

/** Adds products to a custom order: pick one from the catalog, or type any product by name. */
export function OrderItemsField({ items, onChange, error }: Props) {
  const [name, setName] = useState('');
  const [qty, setQty] = useState('1');
  const [picked, setPicked] = useState<string | undefined>(undefined);
  const term = useDebouncedValue(name.trim(), 350);
  const matches = useQuery({
    queryKey: ['catalog', 'custom-order-suggest', term],
    queryFn: () => searchProducts({ search: term }, 1),
    enabled: term.length >= MIN_SEARCH && !picked,
  });
  const amount = Number(qty);
  const canAdd = name.trim().length > 0 && Number.isInteger(amount) && amount > 0;

  const add = () => {
    if (!canAdd) return;
    onChange([...items, { itemId: picked, name: name.trim(), qty: amount }]);
    setName('');
    setQty('1');
    setPicked(undefined);
  };

  return (
    <View className="gap-[10px]">
      <Text accessibilityRole="header" className="font-poppins-semibold text-[16px] text-ink">
        Products
      </Text>
      {items.map((item, index) => (
        <View
          key={`${item.name}-${index}`}
          className="flex-row items-center gap-[10px] rounded-[14px] bg-surface px-[14px] py-[10px]"
        >
          <Text className="flex-1 font-inter text-[13.5px] text-ink" numberOfLines={2}>
            {item.qty} × {item.name}
          </Text>
          <Pressable
            onPress={() => onChange(items.filter((_, position) => position !== index))}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${item.name}`}
          >
            <Icon name="close" size={18} color={colors.muted} />
          </Pressable>
        </View>
      ))}
      <TextField
        label="Product"
        icon="search"
        value={name}
        onChangeText={(value) => {
          setName(value);
          setPicked(undefined);
        }}
        placeholder="Search the catalog or type a name"
      />
      {!picked && term.length >= MIN_SEARCH
        ? matches.data?.items.slice(0, SUGGESTIONS).map((product) => (
            <Pressable
              key={product.id}
              onPress={() => {
                setName(product.name);
                setPicked(product.id);
              }}
              accessibilityRole="button"
              className="rounded-[12px] border border-[#EEF0F3] px-[12px] py-[10px] active:bg-chip"
            >
              <Text className="font-inter text-[13px] text-ink" numberOfLines={2}>
                {product.name}
              </Text>
            </Pressable>
          ))
        : null}
      <TextField
        label="Quantity"
        icon="layers"
        value={qty}
        onChangeText={(value) => setQty(value.replace(/\D/g, ''))}
        keyboardType="number-pad"
      />
      <SubmitButton label="Add product" variant="outline" onPress={add} />
      {error ? <Text className="font-inter text-[12.5px] text-danger">{error}</Text> : null}
    </View>
  );
}

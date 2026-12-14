import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Image, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons/icon';
import { EmptyState } from '@/components/listing/empty-state';
import { ListingHeader } from '@/components/listing/listing-header';
import { Bone, SkeletonPulse } from '@/components/motion/bone';
import { FadeSwap } from '@/components/motion/fade-swap';
import { PressableScale } from '@/components/motion/pressable-scale';
import { toUserMessage } from '@/errors';
import { useGoBack } from '@/hooks/use-go-back';
import { listBrandCards } from '@/services/catalog/product-service';
import { colors } from '@/theme/tokens';
import type { HomeBrand } from '@/types/home';

const COLUMNS = 3;

function BrandTile({ brand, onPress }: { brand: HomeBrand; onPress: () => void }) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={brand.name}
      className="flex-1"
      contentClassName="h-[84px] items-center justify-center overflow-hidden rounded-[14px] bg-chip px-[6px]"
    >
      {brand.logoUrl ? (
        <Image
          source={{ uri: brand.logoUrl }}
          style={{ width: '86%', height: 44, mixBlendMode: 'multiply' }}
          resizeMode="contain"
          resizeMethod="resize"
          accessibilityLabel={brand.name}
        />
      ) : (
        <Text className="text-center font-poppins-semibold text-[13px] text-ink" numberOfLines={2}>
          {brand.name}
        </Text>
      )}
    </PressableScale>
  );
}

function TilesSkeleton() {
  return (
    <SkeletonPulse>
      <View className="flex-row flex-wrap gap-[10px] p-md">
        {Array.from({ length: 12 }, (_, index) => (
          <Bone key={index} className="h-[84px] w-[30%] rounded-[14px]" />
        ))}
      </View>
    </SkeletonPulse>
  );
}

/** Every brand on Sunhub; tapping one opens the shop filtered to it. */
export function BrandsScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const brands = useQuery({
    queryKey: ['catalog', 'brand-cards'],
    queryFn: listBrandCards,
    staleTime: 30 * 60 * 1000,
  });

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const all = brands.data ?? [];
    const visible = needle ? all.filter((brand) => brand.name.toLowerCase().includes(needle)) : all;
    // A short last row would stretch its tiles, so it is filled with invisible ones.
    const missing = (COLUMNS - (visible.length % COLUMNS)) % COLUMNS;
    const fillers = Array.from({ length: missing }, (_, index) => ({
      id: `filler-${index}`,
      name: '',
      initials: '',
    }));
    return [...visible, ...fillers];
  }, [brands.data, query]);

  return (
    <View className="flex-1 bg-white">
      <ListingHeader title="Brands" onBack={goBack} />
      <View className="mx-md my-sm h-11 flex-row items-center gap-sm rounded-full bg-chip px-[14px]">
        <Icon name="search" size={16} color={colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search brands"
          placeholderTextColor={colors.faint}
          autoCorrect={false}
          accessibilityLabel="Search brands"
          className="flex-1 font-inter text-[14px] text-ink"
        />
      </View>
      {brands.isLoading ? <TilesSkeleton /> : null}
      {brands.error && !brands.data ? (
        <EmptyState
          icon="bell"
          title="Could not load brands"
          message={toUserMessage(brands.error)}
          actionLabel="Try again"
          onAction={() => void brands.refetch()}
        />
      ) : null}
      {brands.data ? (
        <FadeSwap>
          <FlatList
            data={rows}
            numColumns={COLUMNS}
            keyExtractor={(brand) => brand.id}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={15}
            windowSize={7}
            columnWrapperStyle={{ gap: 10, paddingHorizontal: 16 }}
            contentContainerStyle={{ rowGap: 10, paddingBottom: insets.bottom + 24 }}
            ListEmptyComponent={
              <EmptyState title="No brands found" message="Try a different name." />
            }
            renderItem={({ item }) =>
              item.name ? (
                <BrandTile
                  brand={item}
                  onPress={() => router.push({ pathname: '/products', params: { brand: item.id } })}
                />
              ) : (
                <View className="flex-1" />
              )
            }
          />
        </FadeSwap>
      ) : null}
    </View>
  );
}

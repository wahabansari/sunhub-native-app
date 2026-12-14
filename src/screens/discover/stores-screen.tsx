import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { PagedList } from '@/components/account/paged-list';
import { StoreRow } from '@/components/discover/store-row';
import { ChoiceChips } from '@/components/forms/choice-chips';
import { TextField } from '@/components/forms/text-field';
import { ListingHeader } from '@/components/listing/listing-header';
import { PROJECT_SERVICES } from '@/constants/project-services';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useSavedStores, useStoreDirectory, useToggleSavedStore } from '@/hooks/use-discover';
import { useGoBack } from '@/hooks/use-go-back';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { AccountPage } from '@/screens/account/account-page';
import type { StoreSort, StoreSummary } from '@/types/discover';

const SORTS: { value: StoreSort; label: string }[] = [
  { value: 'recent', label: 'Newest' },
  { value: 'popular', label: 'Popular' },
  { value: 'az', label: 'A to Z' },
  { value: 'za', label: 'Z to A' },
];

function useStoreActions() {
  const router = useRouter();
  const requireAuth = useRequireAuth();
  const saved = useSavedStores();
  const toggle = useToggleSavedStore();
  const savedIds = new Set(saved.stores.map((store) => store.id));

  const render = (store: StoreSummary) => (
    <StoreRow
      store={store}
      isSaved={savedIds.has(store.id)}
      onOpen={() =>
        router.push({ pathname: '/storefront/[sellerId]', params: { sellerId: store.sellerId } })
      }
      onToggleSave={() =>
        requireAuth('Sign in to save stores and find them again later.', () => {
          if (!toggle.isPending) {
            toggle.mutate({ storeId: store.id, wasSaved: savedIds.has(store.id) });
          }
        })
      }
    />
  );

  return { saved, render };
}

/** Every seller with a public storefront, searchable and filterable by service. */
export function StoresScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const requireAuth = useRequireAuth();
  const [search, setSearch] = useState('');
  const [service, setService] = useState('');
  const [sort, setSort] = useState<StoreSort>('recent');
  const debounced = useDebouncedValue(search, 350);
  const stores = useStoreDirectory({ search: debounced, service, sort });
  const { render } = useStoreActions();
  const sortLabel = SORTS.find((entry) => entry.value === sort)?.label ?? '';

  return (
    <View className="flex-1 bg-white">
      <ListingHeader
        title="Storefronts"
        onBack={goBack}
        actions={[
          {
            icon: 'heart',
            label: 'Saved stores',
            onPress: () =>
              requireAuth('Sign in to see your saved stores.', () =>
                router.push('/account/saved-stores'),
              ),
          },
        ]}
      />
      <View className="gap-[10px] px-md pt-[10px]">
        <TextField
          label="Search stores"
          icon="search"
          value={search}
          onChangeText={setSearch}
          placeholder="Business name"
          autoCorrect={false}
        />
        <ChoiceChips
          label=""
          options={SORTS.map((entry) => entry.label)}
          selected={sortLabel}
          onToggle={(label) => {
            const next = SORTS.find((entry) => entry.label === label);
            if (next) setSort(next.value);
          }}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-[8px] pb-[6px]">
            {PROJECT_SERVICES.map((name) => (
              <ChoiceChips
                key={name}
                label=""
                options={[name]}
                selected={service}
                onToggle={(value) => setService(value === service ? '' : value)}
              />
            ))}
          </View>
        </ScrollView>
      </View>
      <PagedList
        data={stores.items}
        keyOf={(store) => store.id}
        renderItem={render}
        isLoading={stores.isLoading}
        isRefreshing={stores.isRefreshing}
        isLoadingMore={stores.isLoadingMore}
        error={stores.error}
        emptyTitle="No stores found"
        emptyMessage="Try another name or service."
        onLoadMore={stores.loadMore}
        onRefresh={stores.refresh}
      />
    </View>
  );
}

function SavedList() {
  const { saved, render } = useStoreActions();

  return (
    <PagedList
      data={saved.stores}
      keyOf={(store) => store.id}
      renderItem={render}
      isLoading={saved.isLoading}
      isRefreshing={saved.isRefreshing}
      isLoadingMore={false}
      error={saved.error}
      emptyTitle="No saved stores"
      emptyMessage="Tap the heart on a storefront to keep it here."
      onLoadMore={() => undefined}
      onRefresh={saved.refresh}
    />
  );
}

export function SavedStoresScreen() {
  return (
    <AccountPage title="Saved stores">
      <SavedList />
    </AccountPage>
  );
}

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';

import { InfoCard } from '@/components/account/account-parts';
import { PagedList } from '@/components/account/paged-list';
import { Bone, SkeletonPulse } from '@/components/motion/bone';
import { ReviewForm } from '@/components/reviews/reviews-section';
import { useOrders } from '@/hooks/use-account-data';
import { useMyReview } from '@/hooks/use-reviews';
import { formatDate } from '@/utils/dates';
import { purchasedProducts, type PurchasedProduct } from '@/utils/purchases';

import { AccountPage } from './account-page';

function MyReview({ uuid }: { uuid: string }) {
  const mine = useMyReview(uuid);

  if (mine.isLoading) {
    return (
      <SkeletonPulse>
        <Bone className="h-[90px] w-full rounded-[12px]" />
      </SkeletonPulse>
    );
  }
  return <ReviewForm key={mine.data?.id ?? 'new'} uuid={uuid} existing={mine.data ?? null} />;
}

function ProductCard({ product }: { product: PurchasedProduct }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <InfoCard>
      <Pressable
        onPress={() => router.push(`/products/${product.id}`)}
        accessibilityRole="button"
        accessibilityLabel={`Open ${product.name}`}
      >
        <Text className="font-poppins-semibold text-[14px] text-ink">{product.name}</Text>
        <Text className="font-inter text-[12px] text-muted">Bought {formatDate(product.date)}</Text>
      </Pressable>
      <Pressable
        onPress={() => setOpen((value) => !value)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        className="self-start"
      >
        <Text className="font-poppins-semibold text-[13px] text-primary">
          {open ? 'Close' : 'Rate this product'}
        </Text>
      </Pressable>
      {open ? <MyReview uuid={product.id} /> : null}
    </InfoCard>
  );
}

function ReviewList() {
  const orders = useOrders();
  const products = purchasedProducts(orders.items);

  return (
    <PagedList
      data={products}
      keyOf={(product) => product.id}
      renderItem={(product) => <ProductCard product={product} />}
      isLoading={orders.isLoading}
      isRefreshing={orders.isRefreshing}
      isLoadingMore={orders.isLoadingMore}
      error={orders.error}
      emptyTitle="Nothing to review yet"
      emptyMessage="Products you buy will show up here so you can rate them."
      onLoadMore={orders.loadMore}
      onRefresh={orders.refresh}
    />
  );
}

/** Buyer: rate the products bought on this account and edit earlier reviews. */
export function ReviewsScreen() {
  return (
    <AccountPage title="My reviews" role="buyer">
      <ReviewList />
    </AccountPage>
  );
}

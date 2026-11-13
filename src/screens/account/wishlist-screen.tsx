import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { InfoCard } from '@/components/account/account-parts';
import { PagedList } from '@/components/account/paged-list';
import { ProductImage } from '@/components/catalog/product-image';
import { useAddToCart } from '@/hooks/use-cart';
import { useRemoveFromWishlist, useWishlist } from '@/hooks/use-wishlist';
import type { HomeProduct } from '@/types/home';
import { formatMoney } from '@/utils/home-format';

import { AccountPage } from './account-page';

type RowProps = {
  product: HomeProduct;
  onOpen: () => void;
  onAdd: () => void;
  onRemove: () => void;
};

function WishlistRow({ product, onOpen, onAdd, onRemove }: RowProps) {
  const inStock = (product.stock ?? 0) > 0;

  return (
    <InfoCard>
      <Pressable onPress={onOpen} accessibilityRole="button" className="flex-row gap-[12px]">
        <View
          className="h-[72px] w-[72px] overflow-hidden rounded-[12px] bg-chip"
          style={{ isolation: 'isolate' }}
        >
          <ProductImage
            uri={product.imageUrl}
            label={product.name}
            inset={{ top: 4, x: 4, bottom: 4 }}
          />
        </View>
        <View className="flex-1 gap-[4px]">
          <Text className="font-poppins-medium text-[13.5px] text-ink" numberOfLines={2}>
            {product.name}
          </Text>
          <Text className="font-inter-bold text-[15px] text-ink">
            {formatMoney(product.price)}
            <Text className="font-inter text-[11.5px] text-muted"> / {product.unit}</Text>
          </Text>
          <Text
            className={`font-inter-medium text-[12px] ${inStock ? 'text-[#15803D]' : 'text-muted'}`}
          >
            {inStock ? 'In stock' : 'Out of stock'}
          </Text>
        </View>
      </Pressable>
      <View className="flex-row items-center justify-between pt-[4px]">
        <Pressable onPress={onRemove} hitSlop={8} accessibilityRole="button">
          <Text className="font-poppins-medium text-[12.5px] text-muted">Remove</Text>
        </Pressable>
        {inStock ? (
          <Pressable
            onPress={onAdd}
            accessibilityRole="button"
            className="h-[36px] items-center justify-center rounded-full bg-primary px-[16px] active:bg-primary-pressed"
          >
            <Text className="font-poppins-semibold text-[13px] text-white">Add to cart</Text>
          </Pressable>
        ) : null}
      </View>
    </InfoCard>
  );
}

/** Products the buyer saved for later. */
export function WishlistScreen() {
  const router = useRouter();
  const wishlist = useWishlist();
  const remove = useRemoveFromWishlist();
  const { add } = useAddToCart();

  return (
    <AccountPage title="Wishlist">
      <PagedList
        data={wishlist.products}
        keyOf={(product) => product.id}
        renderItem={(product) => (
          <WishlistRow
            product={product}
            onOpen={() => router.push(`/products/${product.id}`)}
            onAdd={() =>
              add(product.id, product.moq ?? 1, { moq: product.moq, stock: product.stock })
            }
            onRemove={() => remove.mutate(product.id)}
          />
        )}
        summary={`${wishlist.products.length} saved ${wishlist.products.length === 1 ? 'product' : 'products'}`}
        isLoading={wishlist.isLoading}
        isRefreshing={wishlist.isRefreshing}
        isLoadingMore={false}
        error={wishlist.error}
        emptyTitle="Your wishlist is empty"
        emptyMessage="Tap the heart on a product to save it here."
        onLoadMore={() => undefined}
        onRefresh={wishlist.refresh}
      />
    </AccountPage>
  );
}

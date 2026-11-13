import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/listing/empty-state';
import { Bone, SkeletonPulse } from '@/components/motion/bone';
import { useSalesSnapshot } from '@/hooks/use-seller';
import { AccountPage } from '@/screens/account/account-page';
import { isMoneyMetric } from '@/services/seller/seller-mappers';
import type { SalesMetric } from '@/types/seller';
import { formatMoney } from '@/utils/home-format';

function MetricCard({ metric }: { metric: SalesMetric }) {
  return (
    <View className="min-w-[46%] flex-1 gap-[4px] rounded-[16px] bg-surface p-md">
      <Text className="font-inter-medium text-[12px] text-muted">{metric.label}</Text>
      <Text className="font-poppins-semibold text-[22px] text-ink">
        {isMoneyMetric(metric) ? formatMoney(metric.value) : metric.value.toLocaleString('en-US')}
      </Text>
    </View>
  );
}

/** Seller: the headline numbers of the store, from the payout snapshot. */
export function SnapshotScreen() {
  const insets = useSafeAreaInsets();
  const snapshot = useSalesSnapshot();

  return (
    <AccountPage title="Sales snapshot" role="seller">
      {snapshot.isLoading ? (
        <SkeletonPulse>
          <View className="flex-row flex-wrap gap-[12px] p-md">
            {[0, 1, 2, 3].map((index) => (
              <Bone key={index} className="h-[86px] w-[46%] flex-1 rounded-[16px]" />
            ))}
          </View>
        </SkeletonPulse>
      ) : null}
      {snapshot.error && !snapshot.metrics.length ? (
        <EmptyState
          icon="bell"
          title="Could not load your snapshot"
          message={snapshot.error}
          actionLabel="Try again"
          onAction={snapshot.refresh}
        />
      ) : null}
      {!snapshot.isLoading && !snapshot.error && !snapshot.metrics.length ? (
        <EmptyState
          icon="trend"
          title="No sales data yet"
          message="Your numbers appear after your first sale."
        />
      ) : null}
      {snapshot.metrics.length ? (
        <ScrollView
          refreshControl={
            <RefreshControl refreshing={snapshot.isRefreshing} onRefresh={snapshot.refresh} />
          }
          contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }}
        >
          <View className="flex-row flex-wrap gap-[12px]">
            {snapshot.metrics.map((metric) => (
              <MetricCard key={metric.key} metric={metric} />
            ))}
          </View>
        </ScrollView>
      ) : null}
    </AccountPage>
  );
}

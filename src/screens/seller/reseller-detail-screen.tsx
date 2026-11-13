import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConfirmRemove } from '@/components/account/account-parts';
import { useToast } from '@/components/feedback/toast';
import { FormBanner } from '@/components/forms/form-banner';
import { EmptyState } from '@/components/listing/empty-state';
import { Bone, SkeletonPulse } from '@/components/motion/bone';
import { LocationsSection } from '@/components/seller/locations-section';
import { ResellerDetailsForm } from '@/components/seller/reseller-details-form';
import { toUserMessage } from '@/errors';
import { useRemoveReseller, useReseller, useSaveReseller } from '@/hooks/use-resellers';
import { AccountPage } from '@/screens/account/account-page';

/** Seller: add a fulfillment service, or edit one and manage its locations. */
export function ResellerDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const resellerId = typeof id === 'string' && id !== 'new' ? id : undefined;
  const { reseller, isLoading, error, refresh } = useReseller(resellerId);
  const save = useSaveReseller(resellerId);
  const remove = useRemoveReseller();

  return (
    <AccountPage
      title={resellerId ? 'Fulfillment service' : 'Add fulfillment service'}
      role="seller"
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, gap: 24, paddingBottom: insets.bottom + 24 }}
      >
        {resellerId && isLoading ? (
          <SkeletonPulse>
            <Bone className="h-[200px] w-full rounded-[16px]" />
          </SkeletonPulse>
        ) : null}
        {resellerId && error && !reseller ? (
          <EmptyState
            icon="building"
            title="Could not load this service"
            message={error}
            actionLabel="Try again"
            onAction={refresh}
          />
        ) : null}
        {!resellerId || reseller ? (
          <ResellerDetailsForm
            key={reseller?.id ?? 'new'}
            initial={reseller ?? undefined}
            isSaving={save.isPending}
            error={save.error ? toUserMessage(save.error) : null}
            submitLabel={resellerId ? 'Save changes' : 'Add service'}
            onSubmit={(input) =>
              save.mutate(input, {
                onSuccess: () => {
                  toast.show(resellerId ? 'Service updated' : 'Service added', 'info');
                  if (!resellerId) router.back();
                },
              })
            }
          />
        ) : null}
        {reseller ? (
          <LocationsSection resellerId={reseller.id} locations={reseller.locations} />
        ) : null}
        {reseller ? (
          <View className="gap-[8px]">
            {remove.error ? (
              <FormBanner tone="error" message={toUserMessage(remove.error)} />
            ) : null}
            <Text className="font-inter text-[12.5px] text-muted">
              Remove this fulfillment service
            </Text>
            <ConfirmRemove
              isBusy={remove.isPending}
              onConfirm={() =>
                remove.mutate(reseller.id, {
                  onSuccess: () => {
                    toast.show('Service removed', 'info');
                    router.back();
                  },
                })
              }
            />
          </View>
        ) : null}
      </ScrollView>
    </AccountPage>
  );
}

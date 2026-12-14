import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuRow, StatusChip } from '@/components/account/account-parts';
import { ActionSheet } from '@/components/feedback/action-sheet';
import { FormBanner } from '@/components/forms/form-banner';
import { SubmitButton } from '@/components/forms/submit-button';
import { useAuth } from '@/hooks/use-auth';
import { isCustomer, isSeller, roleLabel } from '@/utils/roles';

import { AccountPage } from './account-page';

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View>
      <Text className="pb-[2px] font-inter-semibold text-[12px] uppercase tracking-[0.6px] text-muted">
        {title}
      </Text>
      {children}
    </View>
  );
}

/**
 * The account home. What it lists depends on the account's roles: buyers get their purchases,
 * sellers get their listings and sales, and an account that is both gets everything.
 */
export function AccountHubScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, signOut } = useAuth();
  const [confirmingSignOut, setConfirmingSignOut] = useState(false);
  const user = state.user;
  const roles = user?.roles ?? [];
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Sunhub member';

  return (
    <AccountPage title="My account">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, gap: 22, paddingBottom: insets.bottom + 24 }}
      >
        <View className="flex-row items-center gap-[14px] rounded-[18px] bg-surface p-md">
          <View className="h-[52px] w-[52px] items-center justify-center rounded-full bg-primary">
            <Text className="font-poppins-semibold text-[20px] text-white">
              {name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View className="flex-1 gap-[4px]">
            <Text className="font-poppins-semibold text-[17px] text-ink" numberOfLines={1}>
              {name}
            </Text>
            {user?.email ? (
              <Text className="font-inter text-[13px] text-muted" numberOfLines={1}>
                {user.email}
              </Text>
            ) : null}
            <StatusChip status="active" label={roleLabel(roles)} />
          </View>
        </View>

        {isCustomer(roles) ? (
          <Group title="Buying">
            <MenuRow
              icon="heart"
              label="Wishlist"
              hint="Products you saved"
              onPress={() => router.push('/account/wishlist')}
            />
            <MenuRow
              icon="chat"
              label="Trader deals"
              hint="Your bids, offers and chats"
              onPress={() => router.push('/account/trader')}
            />
            <MenuRow
              icon="cart"
              label="My purchases"
              hint="Orders you have placed"
              onPress={() => router.push('/account/orders')}
            />
            <MenuRow
              icon="star"
              label="My reviews"
              hint="Rate products you bought"
              onPress={() => router.push('/account/reviews')}
            />
          </Group>
        ) : null}

        {isSeller(roles) ? (
          <Group title="Selling">
            <MenuRow
              icon="trend"
              label="Sales snapshot"
              hint="Your store at a glance"
              onPress={() => router.push('/account/snapshot')}
            />
            <MenuRow
              icon="layers"
              label="My listings"
              hint="Products you sell"
              onPress={() => router.push('/account/listings')}
            />
            <MenuRow
              icon="chat"
              label="Offers received"
              hint="Buyers bidding on your deals"
              onPress={() => router.push('/account/offers')}
            />
            <MenuRow
              icon="doc"
              label="Trader listings"
              hint="Your negotiable deals"
              onPress={() => router.push('/account/deals')}
            />
            <MenuRow
              icon="trend"
              label="Sold items"
              hint="Orders from your buyers"
              onPress={() => router.push('/account/sales')}
            />
            <MenuRow
              icon="building"
              label="Business profile"
              hint="Business address and payouts with Stripe"
              onPress={() => router.push('/account/payouts')}
            />
            <MenuRow
              icon="pin"
              label="Fulfillment services"
              hint="Custom order partners and their locations"
              onPress={() => router.push('/account/resellers')}
            />
            {user?.id ? (
              <MenuRow
                icon="sun"
                label="My storefront"
                hint="Your public page and projects"
                onPress={() =>
                  router.push({
                    pathname: '/storefront/[sellerId]',
                    params: { sellerId: user.id ?? '' },
                  })
                }
              />
            ) : null}
            <MenuRow
              icon="plus"
              label="Add a project"
              hint="Show off finished work on your storefront"
              onPress={() =>
                router.push({
                  pathname: '/account/projects/[projectId]',
                  params: { projectId: 'new' },
                })
              }
            />
          </Group>
        ) : null}

        <Group title="Account">
          <MenuRow
            icon="doc"
            label="Track an order"
            hint="Status and shipment tracking"
            onPress={() => router.push('/order-status')}
          />
          <MenuRow
            icon="building"
            label="Saved stores"
            hint="Storefronts you follow"
            onPress={() => router.push('/account/saved-stores')}
          />
          <MenuRow
            icon="chat"
            label="Explore & help"
            hint="Stores, videos, quotes, FAQ and legal"
            onPress={() => router.push('/info')}
          />
          <MenuRow
            icon="user"
            label="Account settings"
            hint="Profile and password"
            onPress={() => router.push('/account/settings')}
          />
          <MenuRow
            icon="pin"
            label="Saved addresses"
            onPress={() => router.push('/account/addresses')}
          />
          <MenuRow icon="lock" label="Saved cards" onPress={() => router.push('/account/cards')} />
        </Group>

        {state.error ? <FormBanner tone="error" message={state.error} /> : null}
        <SubmitButton
          label="Sign out"
          variant="outline"
          onPress={() => setConfirmingSignOut(true)}
          isLoading={state.isSubmitting}
        />
      </ScrollView>
      <ActionSheet
        visible={confirmingSignOut}
        title="Sign out?"
        message="You can sign back in anytime. Your cart is saved to your account."
        layout="row"
        onClose={() => setConfirmingSignOut(false)}
        actions={[
          { label: 'Cancel', variant: 'outline', onPress: () => setConfirmingSignOut(false) },
          {
            label: 'Sign out',
            variant: 'danger',
            onPress: () => {
              setConfirmingSignOut(false);
              void signOut().then(() => router.replace('/'));
            },
          },
        ]}
      />
    </AccountPage>
  );
}

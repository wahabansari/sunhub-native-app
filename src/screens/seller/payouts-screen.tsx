import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InfoCard } from '@/components/account/account-parts';
import { FormBanner } from '@/components/forms/form-banner';
import { BusinessAddressForm } from '@/components/seller/business-address-form';
import { SubmitButton } from '@/components/forms/submit-button';
import { TextField } from '@/components/forms/text-field';
import { EmptyState } from '@/components/listing/empty-state';
import { Bone, SkeletonPulse } from '@/components/motion/bone';
import { toUserMessage } from '@/errors';
import { useBusinessAddress } from '@/hooks/use-business-address';
import { useCreatePayout, usePayoutAccount, useStartOnboarding } from '@/hooks/use-seller';
import { AccountPage } from '@/screens/account/account-page';
import { normalizeWebsite } from '@/services/seller/seller-service';
import { BUSINESS_TYPES, type BusinessType } from '@/types/seller';

function typeLabel(type: string): string {
  const text = type.replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function CreateForm({ hasAddress }: { hasAddress: boolean }) {
  const create = useCreatePayout();
  const [name, setName] = useState('');
  const [type, setType] = useState<BusinessType>('individual');
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<{ name?: string; website?: string; address?: string }>({});

  const submit = () => {
    const found = {
      name: name.trim() ? undefined : 'Enter your business name.',
      website: normalizeWebsite(website)
        ? undefined
        : 'Enter a valid website, for example example.com.',
      address: hasAddress ? undefined : 'Save your business address above first.',
    };
    setErrors(found);
    if (found.name || found.website || found.address) return;
    create.mutate({ businessName: name, businessType: type, website });
  };

  return (
    <View className="gap-[16px]">
      <Text className="font-inter text-[13.5px] leading-[20px] text-muted">
        Set up payouts to get paid for your sales. You will finish verification with Stripe, our
        payment partner, in your browser.
      </Text>
      <TextField
        label="Business name"
        icon="building"
        required
        value={name}
        onChangeText={setName}
        error={errors.name}
        placeholder="Enter your business name"
        autoCapitalize="words"
      />
      <View className="gap-[8px]">
        <Text className="font-inter-medium text-[13px] text-ink-soft">
          Business type<Text className="text-danger"> *</Text>
        </Text>
        <View className="flex-row flex-wrap gap-[8px]">
          {BUSINESS_TYPES.map((option) => {
            const on = option === type;
            return (
              <Pressable
                key={option}
                onPress={() => setType(option)}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                className={`h-[36px] justify-center rounded-full border px-[14px] ${
                  on ? 'border-primary bg-primary-light' : 'border-[#D9DDE3] bg-white'
                }`}
              >
                <Text
                  className={`font-inter-medium text-[13px] ${on ? 'text-primary' : 'text-[#374151]'}`}
                >
                  {typeLabel(option)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <TextField
        label="Business website"
        icon="search"
        required
        value={website}
        onChangeText={setWebsite}
        error={errors.website}
        placeholder="https://example.com"
        autoCapitalize="none"
        keyboardType="url"
      />
      {errors.address ? <FormBanner tone="error" message={errors.address} /> : null}
      {create.error ? <FormBanner tone="error" message={toUserMessage(create.error)} /> : null}
      <SubmitButton label="Continue to Stripe" onPress={submit} isLoading={create.isPending} />
    </View>
  );
}

/** Seller: the payout account, and the way into Stripe to create or finish it. */
export function PayoutsScreen() {
  const insets = useSafeAreaInsets();
  const payout = usePayoutAccount();
  const business = useBusinessAddress();
  const onboarding = useStartOnboarding();

  return (
    <AccountPage title="Business profile" role="seller">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, gap: 18, paddingBottom: insets.bottom + 24 }}
      >
        <Text accessibilityRole="header" className="font-poppins-semibold text-[16px] text-ink">
          Business address
        </Text>
        {business.isLoading ? (
          <SkeletonPulse>
            <Bone className="h-[180px] w-full rounded-[16px]" />
          </SkeletonPulse>
        ) : business.error ? (
          <EmptyState
            icon="bell"
            title="Could not load your business address"
            message={business.error}
            actionLabel="Try again"
            onAction={business.refresh}
          />
        ) : (
          <BusinessAddressForm key={business.address?.id ?? 'new'} saved={business.address} />
        )}
        <Text accessibilityRole="header" className="font-poppins-semibold text-[16px] text-ink">
          Payouts
        </Text>
        {payout.isLoading ? (
          <SkeletonPulse>
            <Bone className="h-[110px] w-full rounded-[16px]" />
          </SkeletonPulse>
        ) : null}
        {payout.error && !payout.account ? (
          <EmptyState
            icon="bell"
            title="Could not load payout details"
            message={payout.error}
            actionLabel="Try again"
            onAction={payout.refresh}
          />
        ) : null}
        {!payout.isLoading && !payout.error && !payout.account ? (
          <CreateForm hasAddress={Boolean(business.address)} />
        ) : null}
        {payout.account ? (
          <>
            <InfoCard>
              <Text className="font-poppins-semibold text-[16px] text-ink">
                {payout.account.businessName || 'Payout account'}
              </Text>
              {payout.account.businessType ? (
                <Text className="font-inter text-[13px] text-ink-soft">
                  {typeLabel(payout.account.businessType)}
                </Text>
              ) : null}
              {payout.account.website ? (
                <Text className="font-inter text-[13px] text-muted" numberOfLines={1}>
                  {payout.account.website}
                </Text>
              ) : null}
            </InfoCard>
            <Text className="font-inter text-[13px] leading-[19px] text-muted">
              Your payout account is created. Open Stripe to finish verification or to review how
              you get paid.
            </Text>
            {onboarding.error ? (
              <FormBanner tone="error" message={toUserMessage(onboarding.error)} />
            ) : null}
            <SubmitButton
              label="Open Stripe"
              onPress={() => onboarding.mutate()}
              isLoading={onboarding.isPending}
            />
          </>
        ) : null}
      </ScrollView>
    </AccountPage>
  );
}

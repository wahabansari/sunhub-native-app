import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useToast } from '@/components/feedback/toast';
import { FormBanner } from '@/components/forms/form-banner';
import { SubmitButton } from '@/components/forms/submit-button';
import { TextField } from '@/components/forms/text-field';
import { toUserMessage } from '@/errors';
import { useSaveSmsSettings } from '@/hooks/use-trader';
import { AccountPage } from '@/screens/account/account-page';
import { formatUsPhone } from '@/utils/auth-links';

/** Text-message alerts for one deal chat: get a text when there is a new reply. */
export function SmsAlertsScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const params = useLocalSearchParams<{ offerId?: string; role?: string }>();
  const offerId = typeof params.offerId === 'string' ? params.offerId : '';
  const role = params.role === 'seller' ? 'seller' : 'buyer';
  const save = useSaveSmsSettings(role);
  const [enabled, setEnabled] = useState(true);
  const [mobile, setMobile] = useState('');

  return (
    <AccountPage title="Text alerts" role={role}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: insets.bottom + 24 }}
      >
        <Text className="font-inter text-[13.5px] leading-[20px] text-muted">
          Get a text message when there is a new reply in this chat. Message and data rates may
          apply. You can turn alerts off here at any time.
        </Text>
        <Pressable
          onPress={() => setEnabled((value) => !value)}
          accessibilityRole="switch"
          accessibilityState={{ checked: enabled }}
          className="flex-row items-center justify-between rounded-[14px] border border-[#D9DDE3] px-[14px] py-[14px]"
        >
          <Text className="font-poppins-medium text-[14.5px] text-ink">Text alerts</Text>
          <View
            className={`h-[28px] w-[48px] justify-center rounded-full px-[3px] ${enabled ? 'bg-primary' : 'bg-[#D1D5DB]'}`}
          >
            <View
              className={`h-[22px] w-[22px] rounded-full bg-white ${enabled ? 'self-end' : 'self-start'}`}
            />
          </View>
        </Pressable>
        {enabled ? (
          <TextField
            label="Mobile number"
            icon="phone"
            required
            prefix="+1"
            value={mobile}
            onChangeText={(value) => setMobile(formatUsPhone(value))}
            placeholder="(xxx) xxx-xxxx"
            keyboardType="phone-pad"
            autoComplete="tel"
          />
        ) : null}
        {save.error ? <FormBanner tone="error" message={toUserMessage(save.error)} /> : null}
        <SubmitButton
          label="Save settings"
          isLoading={save.isPending}
          onPress={() =>
            save.mutate(
              { offerId, mobile, enabled },
              { onSuccess: () => toast.show('Text alert settings saved', 'info') },
            )
          }
        />
      </ScrollView>
    </AccountPage>
  );
}

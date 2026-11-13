import { useState } from 'react';
import { View } from 'react-native';

import { useToast } from '@/components/feedback/toast';
import { FormBanner } from '@/components/forms/form-banner';
import { OptionPicker } from '@/components/forms/option-picker';
import { SubmitButton } from '@/components/forms/submit-button';
import { TextField } from '@/components/forms/text-field';
import { US_STATE_NAMES } from '@/constants/us-states';
import { toUserMessage } from '@/errors';
import { useSaveBusinessAddress } from '@/hooks/use-business-address';
import type { SavedAddress } from '@/types/cart';
import { validateAddress } from '@/validation/checkout';

const STATE_OPTIONS = Object.values(US_STATE_NAMES);

function codeOf(stateName: string): string {
  return Object.entries(US_STATE_NAMES).find(([, name]) => name === stateName)?.[0] ?? '';
}

type Values = { address: string; city: string; state: string; zip: string };

/** The address Stripe and buyers see for the business: street, city, state and ZIP. */
export function BusinessAddressForm({ saved }: { saved: SavedAddress | null }) {
  const toast = useToast();
  const save = useSaveBusinessAddress(saved?.id);
  const [values, setValues] = useState<Values>({
    address: saved?.address ?? '',
    city: saved?.city ?? '',
    state: saved?.state ?? '',
    zip: saved?.zip ?? '',
  });
  const [errors, setErrors] = useState<Partial<Values>>({});
  const set = (field: keyof Values) => (value: string) =>
    setValues((current) => ({ ...current, [field]: value }));

  const submit = () => {
    const found = validateAddress(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    save.mutate(values, { onSuccess: () => toast.show('Business address saved', 'info') });
  };

  return (
    <View className="gap-[14px]">
      <TextField
        label="Street address"
        icon="pin"
        required
        value={values.address}
        onChangeText={set('address')}
        error={errors.address}
        placeholder="Street address"
        autoCapitalize="words"
        autoComplete="street-address"
      />
      <TextField
        label="City"
        icon="pin"
        required
        value={values.city}
        onChangeText={set('city')}
        error={errors.city}
        placeholder="City"
        autoCapitalize="words"
      />
      <OptionPicker
        label="State"
        value={US_STATE_NAMES[values.state] ?? ''}
        options={STATE_OPTIONS}
        onChange={(name) => set('state')(codeOf(name))}
        error={errors.state}
        placeholder="Select a state"
      />
      <TextField
        label="ZIP code"
        icon="pin"
        required
        value={values.zip}
        onChangeText={(value) => set('zip')(value.replace(/\D/g, '').slice(0, 5))}
        error={errors.zip}
        placeholder="5-digit ZIP code"
        keyboardType="number-pad"
        autoComplete="postal-code"
      />
      {save.error ? <FormBanner tone="error" message={toUserMessage(save.error)} /> : null}
      <SubmitButton
        label={saved ? 'Update address' : 'Save address'}
        onPress={submit}
        isLoading={save.isPending}
      />
    </View>
  );
}

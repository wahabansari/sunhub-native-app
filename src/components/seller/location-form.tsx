import { useState } from 'react';
import { View } from 'react-native';

import { FormBanner } from '@/components/forms/form-banner';
import { OptionPicker } from '@/components/forms/option-picker';
import { SubmitButton } from '@/components/forms/submit-button';
import { TextField } from '@/components/forms/text-field';
import { US_STATE_NAMES } from '@/constants/us-states';
import type { LocationInput } from '@/types/reseller';
import { validateLocation, type LocationErrors } from '@/validation/reseller';

const STATE_OPTIONS = Object.values(US_STATE_NAMES);

function codeOf(stateName: string): string {
  return Object.entries(US_STATE_NAMES).find(([, name]) => name === stateName)?.[0] ?? '';
}

const EMPTY: LocationInput = { name: '', address: '', city: '', state: '', zip: '' };

type Props = {
  initial?: LocationInput;
  isSaving: boolean;
  /** Message from the last failed save. */
  error: string | null;
  submitLabel: string;
  onSubmit: (input: LocationInput) => void;
  onCancel: () => void;
};

/** Name, street, city, state and ZIP of one fulfillment location. */
export function LocationForm({ initial, isSaving, error, submitLabel, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState<LocationInput>(initial ?? EMPTY);
  const [errors, setErrors] = useState<LocationErrors>({});
  const set = (field: keyof LocationInput) => (value: string) =>
    setValues((current) => ({ ...current, [field]: value }));

  const submit = () => {
    const found = validateLocation(values);
    setErrors(found);
    if (!Object.keys(found).length) onSubmit(values);
  };

  return (
    <View className="gap-[14px]">
      <TextField
        label="Location name"
        icon="building"
        required
        value={values.name}
        onChangeText={set('name')}
        error={errors.name}
        placeholder="e.g. Main warehouse"
        autoCapitalize="words"
      />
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
      {error ? <FormBanner tone="error" message={error} /> : null}
      <SubmitButton label={submitLabel} onPress={submit} isLoading={isSaving} />
      <SubmitButton label="Cancel" variant="outline" onPress={onCancel} />
    </View>
  );
}

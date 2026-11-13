import { useState } from 'react';
import { View } from 'react-native';

import { FormBanner } from '@/components/forms/form-banner';
import { SubmitButton } from '@/components/forms/submit-button';
import { TextField } from '@/components/forms/text-field';
import type { ResellerInput } from '@/types/reseller';
import { validateReseller, type ResellerErrors } from '@/validation/reseller';

const EMPTY: ResellerInput = { company: '', contactName: '', email: '' };

type Props = {
  initial?: ResellerInput;
  isSaving: boolean;
  error: string | null;
  submitLabel: string;
  onSubmit: (input: ResellerInput) => void;
};

/** Company, contact name and contact email of a fulfillment service. */
export function ResellerDetailsForm({ initial, isSaving, error, submitLabel, onSubmit }: Props) {
  const [values, setValues] = useState<ResellerInput>(initial ?? EMPTY);
  const [errors, setErrors] = useState<ResellerErrors>({});
  const set = (field: keyof ResellerInput) => (value: string) =>
    setValues((current) => ({ ...current, [field]: value }));

  const submit = () => {
    const found = validateReseller(values);
    setErrors(found);
    if (!Object.keys(found).length) onSubmit(values);
  };

  return (
    <View className="gap-[14px]">
      <TextField
        label="Company name"
        icon="building"
        required
        value={values.company}
        onChangeText={set('company')}
        error={errors.company}
        placeholder="Company name"
        autoCapitalize="words"
      />
      <TextField
        label="Contact name"
        icon="user"
        required
        value={values.contactName}
        onChangeText={set('contactName')}
        error={errors.contactName}
        placeholder="Who should we contact?"
        autoCapitalize="words"
        autoComplete="name"
      />
      <TextField
        label="Contact email"
        icon="mail"
        required
        value={values.email}
        onChangeText={set('email')}
        error={errors.email}
        placeholder="name@company.com"
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      {error ? <FormBanner tone="error" message={error} /> : null}
      <SubmitButton label={submitLabel} onPress={submit} isLoading={isSaving} />
    </View>
  );
}

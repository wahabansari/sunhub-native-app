import { useState } from 'react';

import { ContactFields, RequestFrame } from '@/components/discover/request-frame';
import { ChoiceChips, TextArea } from '@/components/forms/choice-chips';
import { TextField } from '@/components/forms/text-field';
import { AD_CATEGORIES } from '@/constants/request-options';
import { useSendAdvertising } from '@/hooks/use-discover';
import { type FieldErrors, validateAdvertising } from '@/validation/requests';

/** "Advertise on Sunhub": the marketing offering lead form. */
export function AdvertiseScreen() {
  const send = useSendAdvertising();
  const [contact, setContact] = useState({ name: '', email: '', phone: '' });
  const [company, setCompany] = useState('');
  const [category, setCategory] = useState('');
  const [budget, setBudget] = useState('');
  const [details, setDetails] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});

  const submit = () => {
    const input = { ...contact, company, category, budget, details };
    const found = validateAdvertising(input);
    setErrors(found);
    if (!Object.keys(found).length) send.mutate(input);
  };

  return (
    <RequestFrame
      title="Advertise on Sunhub"
      intro="Reach solar buyers with placements, newsletters, social posts and more. Tell us what you need."
      isSent={send.isSuccess}
      isSending={send.isPending}
      error={send.error}
      invalid={Object.keys(errors).length > 0}
      submitLabel="Send request"
      onSubmit={submit}
    >
      <ContactFields values={contact} onChange={setContact} errors={errors} />
      <TextField
        label="Company name"
        icon="building"
        value={company}
        onChangeText={setCompany}
        autoCapitalize="words"
      />
      <ChoiceChips
        label="Offering"
        required
        options={AD_CATEGORIES}
        selected={category}
        onToggle={setCategory}
        error={errors.category}
      />
      <TextField
        label="Advertising budget (USD)"
        icon="doc"
        value={budget}
        onChangeText={(value) => setBudget(value.replace(/[^\d]/g, ''))}
        keyboardType="number-pad"
      />
      <TextArea label="Additional details" value={details} onChangeText={setDetails} />
    </RequestFrame>
  );
}

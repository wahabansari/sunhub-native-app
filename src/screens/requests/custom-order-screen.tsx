import { useRouter } from 'expo-router';
import { useState } from 'react';

import { OrderItemsField } from '@/components/discover/order-items-field';
import { ContactFields, RequestFrame } from '@/components/discover/request-frame';
import { StatePicker } from '@/components/checkout/state-picker';
import { TextArea } from '@/components/forms/choice-chips';
import { SubmitButton } from '@/components/forms/submit-button';
import { TextField } from '@/components/forms/text-field';
import { US_STATE_NAMES } from '@/constants/us-states';
import { useAuth } from '@/hooks/use-auth';
import { useSendCustomOrder } from '@/hooks/use-discover';
import type { CustomOrderItemInput } from '@/types/discover';
import { type FieldErrors, validateCustomOrder } from '@/validation/requests';

/** Custom order fulfillment: ask Sunhub to source a list of products for delivery to one place. */
export function CustomOrderScreen() {
  const router = useRouter();
  const { state: auth } = useAuth();
  const user = auth.user;
  const send = useSendCustomOrder();
  const [title, setTitle] = useState('');
  const [items, setItems] = useState<CustomOrderItemInput[]>([]);
  const [contact, setContact] = useState(() => ({
    name: [user?.firstName, user?.lastName].filter(Boolean).join(' '),
    email: user?.email ?? '',
    phone: '',
  }));
  const [company, setCompany] = useState('');
  const [stateCode, setStateCode] = useState('');
  const [city, setCity] = useState('');
  const [zip, setZip] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});

  const submit = () => {
    const input = {
      ...contact,
      title,
      items,
      company,
      stateName: US_STATE_NAMES[stateCode] ?? '',
      city,
      zip,
      address,
      notes,
    };
    const found = validateCustomOrder(input);
    setErrors(found);
    if (!Object.keys(found).length) send.mutate(input);
  };

  return (
    <RequestFrame
      title="Custom order"
      intro="Need a specific mix of products? List them and where they should go, and we will source them."
      isSent={send.isSuccess}
      isSending={send.isPending}
      error={send.error}
      invalid={Object.keys(errors).length > 0}
      submitLabel="Send order request"
      onSubmit={submit}
    >
      <SubmitButton
        label="See open custom orders"
        variant="outline"
        onPress={() => router.push('/request/custom-orders')}
      />
      <TextField
        label="Order title"
        icon="doc"
        required
        value={title}
        onChangeText={setTitle}
        error={errors.title}
        placeholder="e.g. 40 panels for a barn roof"
      />
      <OrderItemsField items={items} onChange={setItems} error={errors.items} />
      <StatePicker value={stateCode} onChange={setStateCode} error={errors.state} />
      <TextField
        label="City"
        icon="pin"
        required
        value={city}
        onChangeText={setCity}
        error={errors.city}
      />
      <TextField
        label="ZIP code"
        icon="pin"
        required
        value={zip}
        onChangeText={(value) => setZip(value.replace(/\D/g, '').slice(0, 5))}
        error={errors.zip}
        keyboardType="number-pad"
      />
      <TextField
        label="Address"
        icon="pin"
        required
        value={address}
        onChangeText={setAddress}
        error={errors.address}
      />
      <ContactFields values={contact} onChange={setContact} errors={errors} />
      <TextField label="Company" icon="building" value={company} onChangeText={setCompany} />
      <TextArea label="Additional information" value={notes} onChangeText={setNotes} />
    </RequestFrame>
  );
}

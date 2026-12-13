import { useState } from 'react';
import { Text } from 'react-native';

import { ContactFields, RequestFrame } from '@/components/discover/request-frame';
import { ChoiceChips, TextArea } from '@/components/forms/choice-chips';
import { TextField } from '@/components/forms/text-field';
import * as options from '@/constants/request-options';
import { useSendRvSurvey } from '@/hooks/use-discover';
import { type FieldErrors, validateRvSurvey } from '@/validation/requests';

const Q = options.RV_QUESTIONS;

type Single = 'type' | 'batteries' | 'bank' | 'want' | 'preWired' | 'expand' | 'season' | 'travel';
type Multi = 'equipment' | 'dcLoads' | 'acLoads';

const SINGLE: { key: Single; options: readonly string[] }[] = [
  { key: 'type', options: options.RV_TYPES },
  { key: 'batteries', options: options.RV_BATTERIES },
  { key: 'bank', options: options.RV_BANK_SIZES },
  { key: 'want', options: options.RV_WANTS },
  { key: 'preWired', options: options.RV_PREWIRED },
  { key: 'expand', options: options.RV_YES_NO },
  { key: 'season', options: options.RV_SEASONS },
  { key: 'travel', options: options.RV_TRIPS },
];
const MULTI: { key: Multi; options: readonly string[] }[] = [
  { key: 'equipment', options: options.RV_EQUIPMENT },
  { key: 'dcLoads', options: options.RV_DC_LOADS },
  { key: 'acLoads', options: options.RV_AC_LOADS },
];

/** The RV solar survey; answers go to the team along with the contact details. */
export function RvQuoteScreen() {
  const send = useSendRvSurvey();
  const [contact, setContact] = useState({ name: '', email: '', phone: '' });
  const [zip, setZip] = useState('');
  const [address, setAddress] = useState('');
  const [message, setMessage] = useState('');
  const [year, setYear] = useState('');
  const [model, setModel] = useState('');
  const [amp, setAmp] = useState('');
  const [single, setSingle] = useState<Partial<Record<Single, string>>>({});
  const [multi, setMulti] = useState<Partial<Record<Multi, string[]>>>({});
  const [errors, setErrors] = useState<FieldErrors>({});

  const toggle = (key: Multi, value: string) =>
    setMulti((current) => {
      const chosen = current[key] ?? [];
      const next = chosen.includes(value)
        ? chosen.filter((entry) => entry !== value)
        : [...chosen, value];
      return { ...current, [key]: next };
    });

  const submit = () => {
    const answers = [
      { question: Q.year, answer: year },
      { question: Q.model, answer: model },
      { question: Q.amp, answer: amp },
      ...SINGLE.map(({ key }) => ({ question: Q[key], answer: single[key] ?? '' })),
      ...MULTI.map(({ key }) => ({ question: Q[key], answer: multi[key] ?? [] })),
    ];
    const input = { ...contact, zip, address, message, answers };
    const found = validateRvSurvey(input);
    setErrors(found);
    if (!Object.keys(found).length) send.mutate(input);
  };

  return (
    <RequestFrame
      title="RV solar quote"
      intro="Tell us about your RV and what you want to power. Answer what you know."
      isSent={send.isSuccess}
      isSending={send.isPending}
      error={send.error}
      invalid={Object.keys(errors).length > 0}
      submitLabel="Get my quote"
      onSubmit={submit}
    >
      <Text accessibilityRole="header" className="font-poppins-semibold text-[16px] text-ink">
        Your vehicle
      </Text>
      <TextField
        label={Q.year}
        icon="doc"
        value={year}
        onChangeText={(value) => setYear(value.replace(/\D/g, '').slice(0, 4))}
        keyboardType="number-pad"
      />
      <TextField label={Q.model} icon="doc" value={model} onChangeText={setModel} />
      <TextField
        label={Q.amp}
        icon="doc"
        value={amp}
        onChangeText={(value) => setAmp(value.replace(/[^\d.]/g, ''))}
        keyboardType="decimal-pad"
      />
      {SINGLE.map(({ key, options: choices }) => (
        <ChoiceChips
          key={key}
          label={Q[key]}
          options={choices}
          selected={single[key] ?? ''}
          onToggle={(value) => setSingle((current) => ({ ...current, [key]: value }))}
        />
      ))}
      {MULTI.map(({ key, options: choices }) => (
        <ChoiceChips
          key={key}
          label={Q[key]}
          options={choices}
          selected={multi[key] ?? []}
          onToggle={(value) => toggle(key, value)}
        />
      ))}
      <Text accessibilityRole="header" className="font-poppins-semibold text-[16px] text-ink">
        Your details
      </Text>
      <ContactFields values={contact} onChange={setContact} errors={errors} />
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
      <TextArea label="Message" value={message} onChangeText={setMessage} />
    </RequestFrame>
  );
}

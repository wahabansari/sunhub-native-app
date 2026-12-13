import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FormBanner } from '@/components/forms/form-banner';
import { SubmitButton } from '@/components/forms/submit-button';
import { TextField } from '@/components/forms/text-field';
import { ListingHeader } from '@/components/listing/listing-header';
import { toUserMessage } from '@/errors';
import { useGoBack } from '@/hooks/use-go-back';
import { formatUsPhone } from '@/utils/auth-links';
import type { FieldErrors } from '@/validation/requests';

export type ContactValues = { name: string; email: string; phone: string };

type ContactProps = {
  values: ContactValues;
  onChange: (values: ContactValues) => void;
  errors: FieldErrors;
};

/** Name, email and phone: the three fields every request form asks for. */
export function ContactFields({ values, onChange, errors }: ContactProps) {
  return (
    <>
      <TextField
        label="Your name"
        icon="user"
        required
        value={values.name}
        onChangeText={(name) => onChange({ ...values, name })}
        error={errors.name}
        autoComplete="name"
        autoCapitalize="words"
      />
      <TextField
        label="Email"
        icon="mail"
        required
        value={values.email}
        onChangeText={(email) => onChange({ ...values, email })}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <TextField
        label="Phone"
        icon="phone"
        required
        prefix="+1"
        value={values.phone}
        onChangeText={(phone) => onChange({ ...values, phone: formatUsPhone(phone) })}
        error={errors.phone}
        placeholder="(xxx) xxx-xxxx"
        keyboardType="phone-pad"
        autoComplete="tel"
      />
    </>
  );
}

type Props = {
  title: string;
  intro: string;
  isSent: boolean;
  isSending: boolean;
  error: Error | null;
  /** Shown when the form did not pass its own checks. */
  invalid: boolean;
  submitLabel: string;
  onSubmit: () => void;
  children: ReactNode;
};

/** Header, scrolling form, send button and thank-you state shared by the request pages. */
export function RequestFrame({
  title,
  intro,
  isSent,
  isSending,
  error,
  invalid,
  submitLabel,
  onSubmit,
  children,
}: Props) {
  const goBack = useGoBack();
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-white">
      <ListingHeader title={title} onBack={goBack} />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: insets.bottom + 24 }}
        >
          {isSent ? (
            <>
              <FormBanner
                tone="success"
                message="Thank you! Your request was sent. The Sunhub team will contact you."
              />
              <SubmitButton label="Done" onPress={goBack} />
            </>
          ) : (
            <>
              <Text className="font-inter text-[13.5px] leading-[20px] text-muted">{intro}</Text>
              {children}
              {invalid ? (
                <FormBanner tone="error" message="Please check the highlighted fields." />
              ) : null}
              {error ? <FormBanner tone="error" message={toUserMessage(error)} /> : null}
              <SubmitButton label={submitLabel} onPress={onSubmit} isLoading={isSending} />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

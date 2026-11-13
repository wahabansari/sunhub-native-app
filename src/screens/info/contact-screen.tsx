import { useState } from 'react';
import { Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FormBanner } from '@/components/forms/form-banner';
import { SubmitButton } from '@/components/forms/submit-button';
import { TextField } from '@/components/forms/text-field';
import { ListingHeader } from '@/components/listing/listing-header';
import { CONTACT_PHONE, CONTACT_SUBJECTS } from '@/constants/info-pages';
import { toUserMessage } from '@/errors';
import { useSendContact } from '@/hooks/use-content';
import { useGoBack } from '@/hooks/use-go-back';
import { colors } from '@/theme/tokens';
import { formatUsPhone } from '@/utils/auth-links';
import { isNonEmpty, isValidEmail, isValidUsPhone } from '@/utils/validation';

type Errors = Partial<Record<'name' | 'email' | 'phone' | 'subject' | 'message', string>>;

const MAX_MESSAGE = 2000;

export function validateContact(values: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Errors {
  const errors: Errors = {};
  if (!isNonEmpty(values.name)) errors.name = 'Enter your name.';
  if (!isNonEmpty(values.email)) errors.email = 'Email is required.';
  else if (!isValidEmail(values.email)) errors.email = 'Enter a valid email address.';
  if (!isValidUsPhone(values.phone)) errors.phone = 'Enter a valid 10-digit phone number.';
  if (!values.subject) errors.subject = 'Choose a subject.';
  if (!isNonEmpty(values.message)) errors.message = 'Write your message.';
  return errors;
}

/** Contact form; a Sunhub representative replies within one to two business days. */
export function ContactScreen() {
  const goBack = useGoBack();
  const insets = useSafeAreaInsets();
  const send = useSendContact();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [extra, setExtra] = useState('');
  const [errors, setErrors] = useState<Errors>({});

  const submit = () => {
    const found = validateContact({ name, email, phone, subject, message });
    setErrors(found);
    if (Object.keys(found).length) return;
    send.mutate({
      fullName: name,
      email,
      phone,
      company,
      subject,
      message,
      additionalDetail: extra,
    });
  };

  return (
    <View className="flex-1 bg-white">
      <ListingHeader title="Contact us" onBack={goBack} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: insets.bottom + 24 }}
      >
        {send.isSuccess ? (
          <View className="gap-[12px]">
            <FormBanner
              tone="success"
              message="Thank you! A Sunhub representative will contact you within 24–48 business hours."
            />
            <SubmitButton label="Back" onPress={goBack} />
          </View>
        ) : (
          <>
            <Text className="font-inter text-[13.5px] leading-[20px] text-muted">
              Questions about products, quotes or your account? Send us a message, or call{' '}
              <Text
                onPress={() => void Linking.openURL(`tel:${CONTACT_PHONE.replace(/\D/g, '')}`)}
                accessibilityRole="link"
                className="font-inter-semibold text-primary"
              >
                {CONTACT_PHONE}
              </Text>
              .
            </Text>
            <TextField
              label="Name"
              icon="user"
              required
              value={name}
              onChangeText={setName}
              error={errors.name}
              placeholder="Enter your name"
              autoComplete="name"
              autoCapitalize="words"
            />
            <TextField
              label="Email"
              icon="mail"
              required
              value={email}
              onChangeText={setEmail}
              error={errors.email}
              placeholder="name@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
            <TextField
              label="Phone"
              icon="phone"
              required
              prefix="+1"
              value={phone}
              onChangeText={(value) => setPhone(formatUsPhone(value))}
              error={errors.phone}
              placeholder="(xxx) xxx-xxxx"
              keyboardType="phone-pad"
              autoComplete="tel"
            />
            <TextField
              label="Company"
              icon="building"
              value={company}
              onChangeText={setCompany}
              placeholder="Company name (optional)"
              autoCapitalize="words"
            />
            <View className="gap-[8px]">
              <Text className="font-inter-medium text-[13px] text-ink-soft">
                Subject<Text className="text-danger"> *</Text>
              </Text>
              <View className="flex-row flex-wrap gap-[8px]">
                {CONTACT_SUBJECTS.map((option) => {
                  const on = option.value === subject;
                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => setSubject(option.value)}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: on }}
                      className={`h-[36px] justify-center rounded-full border px-[14px] ${
                        on ? 'border-primary bg-primary-light' : 'border-[#D9DDE3] bg-white'
                      }`}
                    >
                      <Text
                        className={`font-inter-medium text-[13px] ${on ? 'text-primary' : 'text-[#374151]'}`}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {errors.subject ? (
                <Text className="font-inter text-[12.5px] text-danger">{errors.subject}</Text>
              ) : null}
            </View>
            <View className="gap-[6px]">
              <Text className="font-inter-medium text-[13px] text-ink-soft">
                Message<Text className="text-danger"> *</Text>
              </Text>
              <TextInput
                value={message}
                onChangeText={setMessage}
                placeholder="How can we help?"
                placeholderTextColor={colors.faint}
                multiline
                maxLength={MAX_MESSAGE}
                accessibilityLabel="Message"
                textAlignVertical="top"
                className={`min-h-[110px] rounded-[14px] border bg-white px-[14px] py-[12px] font-inter text-[14.5px] text-ink ${
                  errors.message ? 'border-danger' : 'border-[#D9DDE3]'
                }`}
              />
              {errors.message ? (
                <Text className="font-inter text-[12.5px] text-danger">{errors.message}</Text>
              ) : null}
            </View>
            <TextField
              label="Additional details"
              icon="doc"
              value={extra}
              onChangeText={setExtra}
              placeholder="Order number, product link… (optional)"
            />
            {send.error ? <FormBanner tone="error" message={toUserMessage(send.error)} /> : null}
            <SubmitButton label="Send message" onPress={submit} isLoading={send.isPending} />
          </>
        )}
      </ScrollView>
    </View>
  );
}

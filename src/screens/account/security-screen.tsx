import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useToast } from '@/components/feedback/toast';
import { FormBanner } from '@/components/forms/form-banner';
import { OptionPicker } from '@/components/forms/option-picker';
import { SubmitButton } from '@/components/forms/submit-button';
import { TextField } from '@/components/forms/text-field';
import { EmptyState } from '@/components/listing/empty-state';
import { Bone, SkeletonPulse } from '@/components/motion/bone';
import { toUserMessage } from '@/errors';
import { useSaveSecurityQuestions, useSecurityQuestions } from '@/hooks/use-account-data';
import { SECURITY_QUESTION_COUNT } from '@/types/account';

import { AccountPage } from './account-page';

const SLOTS = Array.from({ length: SECURITY_QUESTION_COUNT }, (_, index) => index);

function replaceAt(list: string[], slot: number, value: string): string[] {
  return list.map((entry, index) => (index === slot ? value : entry));
}

function Form({ options, chosen }: { options: string[]; chosen: string[] }) {
  const toast = useToast();
  const save = useSaveSecurityQuestions();
  const [questions, setQuestions] = useState<string[]>(SLOTS.map((slot) => chosen[slot] ?? ''));
  const [answers, setAnswers] = useState<string[]>(SLOTS.map(() => ''));
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    if (questions.some((question) => !question) || answers.some((answer) => !answer.trim())) {
      setError('Choose three different questions and answer each one.');
      return;
    }
    if (new Set(questions).size !== questions.length) {
      setError('Each question can only be used once.');
      return;
    }
    setError(null);
    save.mutate(
      questions.map((question, slot) => ({ question, answer: answers[slot] })),
      {
        onSuccess: () => {
          setAnswers(SLOTS.map(() => ''));
          toast.show('Security questions saved', 'info');
        },
      },
    );
  };

  return (
    <View className="gap-[16px]">
      <Text className="font-inter text-[13.5px] leading-[20px] text-muted">
        These help us confirm it is you if you ever need account recovery. For safety, saved answers
        are never shown; enter all three answers to update them.
      </Text>
      {SLOTS.map((slot) => (
        <View key={slot} className="gap-[10px]">
          <OptionPicker
            label={`Question ${slot + 1}`}
            value={questions[slot]}
            options={options.filter(
              (option) => option === questions[slot] || !questions.includes(option),
            )}
            onChange={(value) => setQuestions((list) => replaceAt(list, slot, value))}
            placeholder="Select a question"
          />
          <TextField
            label={`Answer ${slot + 1}`}
            icon="lock"
            required
            secret
            value={answers[slot]}
            onChangeText={(value) => setAnswers((list) => replaceAt(list, slot, value))}
            placeholder="Enter your answer"
            autoCapitalize="none"
          />
        </View>
      ))}
      {error ? <FormBanner tone="error" message={error} /> : null}
      {save.error ? <FormBanner tone="error" message={toUserMessage(save.error)} /> : null}
      <SubmitButton label="Save security questions" onPress={submit} isLoading={save.isPending} />
    </View>
  );
}

/** Choose and answer three security questions. */
export function SecurityScreen() {
  const insets = useSafeAreaInsets();
  const { options, chosen, isLoading, error } = useSecurityQuestions();

  return (
    <AccountPage title="Security questions">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }}
      >
        {isLoading ? (
          <SkeletonPulse>
            <View className="gap-[14px]">
              <Bone className="h-[50px] w-full rounded-[14px]" />
              <Bone className="h-[50px] w-full rounded-[14px]" />
              <Bone className="h-[50px] w-full rounded-[14px]" />
            </View>
          </SkeletonPulse>
        ) : null}
        {!isLoading && error && !options.length ? (
          <EmptyState icon="shield" title="Could not load security questions" message={error} />
        ) : null}
        {options.length ? <Form key={chosen.join('|')} options={options} chosen={chosen} /> : null}
      </ScrollView>
    </AccountPage>
  );
}

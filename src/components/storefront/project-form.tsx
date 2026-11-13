import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { FormBanner } from '@/components/forms/form-banner';
import { OptionPicker } from '@/components/forms/option-picker';
import { SubmitButton } from '@/components/forms/submit-button';
import { TextField } from '@/components/forms/text-field';
import { HOME_CATEGORIES } from '@/constants/home-content';
import { PROJECT_SERVICES } from '@/constants/project-services';
import { colors } from '@/theme/tokens';
import type { ProjectInput } from '@/types/storefront';
import { validateProject, type ProjectErrors } from '@/validation/storefront';

const SERVICE_OPTIONS = [...PROJECT_SERVICES];
const CATEGORY_OPTIONS = HOME_CATEGORIES.map((category) => category.name);
const MAX_DESCRIPTION = 2000;

const EMPTY: ProjectInput = { title: '', service: '', category: '', location: '', description: '' };

type Props = {
  initial?: ProjectInput;
  isSaving: boolean;
  error: string | null;
  submitLabel: string;
  onSubmit: (input: ProjectInput) => void;
};

/** Title, service, category, location and description of a storefront project. */
export function ProjectForm({ initial, isSaving, error, submitLabel, onSubmit }: Props) {
  const [values, setValues] = useState<ProjectInput>(initial ?? EMPTY);
  const [errors, setErrors] = useState<ProjectErrors>({});
  const set = (field: keyof ProjectInput) => (value: string) =>
    setValues((current) => ({ ...current, [field]: value }));

  const submit = () => {
    const found = validateProject(values);
    setErrors(found);
    if (!Object.keys(found).length) onSubmit(values);
  };

  return (
    <View className="gap-[14px]">
      <TextField
        label="Project title"
        icon="doc"
        required
        value={values.title}
        onChangeText={set('title')}
        error={errors.title}
        placeholder="Type your project title"
        autoCapitalize="sentences"
        maxLength={120}
      />
      <OptionPicker
        label="Service"
        value={values.service}
        options={SERVICE_OPTIONS}
        onChange={set('service')}
        error={errors.service}
        placeholder="Select a service"
      />
      <OptionPicker
        label="Category"
        required={false}
        value={values.category}
        options={CATEGORY_OPTIONS}
        onChange={set('category')}
        placeholder="Select a category"
      />
      <TextField
        label="Location"
        icon="pin"
        required
        value={values.location}
        onChangeText={set('location')}
        error={errors.location}
        placeholder="City, State"
        autoCapitalize="words"
        maxLength={120}
      />
      <View className="gap-[6px]">
        <Text className="font-inter-medium text-[13px] text-ink-soft">Description</Text>
        <TextInput
          value={values.description}
          onChangeText={set('description')}
          placeholder="What did you do on this project?"
          placeholderTextColor={colors.faint}
          accessibilityLabel="Description"
          multiline
          maxLength={MAX_DESCRIPTION}
          textAlignVertical="top"
          className="min-h-[120px] rounded-[14px] border border-[#D9DDE3] bg-white px-[14px] py-[12px] font-inter text-[15px] text-ink"
        />
      </View>
      {error ? <FormBanner tone="error" message={error} /> : null}
      <SubmitButton label={submitLabel} onPress={submit} isLoading={isSaving} />
    </View>
  );
}

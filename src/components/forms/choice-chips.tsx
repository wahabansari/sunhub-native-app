import { Pressable, Text, TextInput, View } from 'react-native';

import { colors } from '@/theme/tokens';

type ChipsProps = {
  label: string;
  options: readonly string[];
  /** One value, or several when the question allows more than one answer. */
  selected: string | readonly string[];
  onToggle: (value: string) => void;
  error?: string;
  required?: boolean;
};

export function ChoiceChips({ label, options, selected, onToggle, error, required }: ChipsProps) {
  const chosen = typeof selected === 'string' ? [selected] : selected;

  return (
    <View className="gap-[8px]">
      {label ? (
        <Text className="font-inter-medium text-[13px] text-ink-soft">
          {label}
          {required ? <Text className="text-danger"> *</Text> : null}
        </Text>
      ) : null}
      <View className="flex-row flex-wrap gap-[8px]">
        {options.map((option) => {
          const on = chosen.includes(option);
          return (
            <Pressable
              key={option}
              onPress={() => onToggle(option)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              className={`min-h-[36px] justify-center rounded-full border px-[14px] py-[6px] ${
                on ? 'border-primary bg-primary-light' : 'border-[#D9DDE3] bg-white'
              }`}
            >
              <Text
                className={`font-inter-medium text-[13px] ${on ? 'text-primary' : 'text-[#374151]'}`}
              >
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text className="font-inter text-[12.5px] text-danger">{error}</Text> : null}
    </View>
  );
}

type AreaProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
};

export function TextArea({ label, value, onChangeText, placeholder, maxLength = 2000 }: AreaProps) {
  return (
    <View className="gap-[6px]">
      <Text className="font-inter-medium text-[13px] text-ink-soft">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.faint}
        multiline
        maxLength={maxLength}
        accessibilityLabel={label}
        textAlignVertical="top"
        className="min-h-[96px] rounded-[14px] border border-[#D9DDE3] bg-white px-[14px] py-[12px] font-inter text-[14.5px] text-ink"
      />
    </View>
  );
}

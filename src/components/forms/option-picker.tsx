import { useState } from 'react';
import { FlatList, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons/icon';
import { colors } from '@/theme/tokens';

type ListProps = {
  title: string;
  options: string[];
  value: string;
  onPick: (value: string) => void;
  onClose: () => void;
};

function OptionList({ title, options, value, onPick, onClose }: ListProps) {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center gap-sm px-md py-sm">
        <Text className="flex-1 font-poppins-semibold text-[18px] text-ink">{title}</Text>
        <Pressable
          onPress={onClose}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Close"
          className="h-9 w-9 items-center justify-center rounded-full bg-chip"
        >
          <Icon name="close" size={18} color={colors.ink} />
        </Pressable>
      </View>
      <FlatList
        data={options}
        keyExtractor={(option) => option}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => onPick(item)}
            accessibilityRole="button"
            accessibilityState={{ selected: item === value }}
            className="flex-row items-center gap-sm border-b border-[#EEF0F3] px-md py-[14px] active:bg-chip"
          >
            <Text
              className={`flex-1 font-inter text-[15px] leading-[21px] ${item === value ? 'text-primary' : 'text-ink'}`}
            >
              {item}
            </Text>
            {item === value ? <Icon name="check" size={18} color={colors.primary} /> : null}
          </Pressable>
        )}
      />
    </View>
  );
}

type Props = {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  /** Shows the required marker; on by default. */
  required?: boolean;
};

/** A field that opens a full-screen list of choices. */
export function OptionPicker({
  label,
  value,
  options,
  onChange,
  error,
  placeholder = 'Select',
  required = true,
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <View className="gap-[6px]">
      <Text className="font-inter-medium text-[13px] text-ink-soft">
        {label}
        {required ? <Text className="text-danger"> *</Text> : null}
      </Text>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value || 'not chosen'}`}
        className={`min-h-[50px] flex-row items-center justify-between gap-sm rounded-[14px] border bg-white px-[14px] py-[10px] ${
          error ? 'border-danger' : 'border-[#D9DDE3]'
        }`}
      >
        <Text
          className={`flex-1 font-inter text-[14.5px] leading-[20px] ${value ? 'text-ink' : 'text-faint'}`}
        >
          {value || placeholder}
        </Text>
        <Icon name="down" size={18} color={colors.muted} />
      </Pressable>
      {error ? <Text className="font-inter text-[12.5px] text-danger">{error}</Text> : null}
      {open ? (
        <Modal visible animationType="slide" onRequestClose={() => setOpen(false)}>
          <SafeAreaProvider>
            <OptionList
              title={label}
              options={options}
              value={value}
              onClose={() => setOpen(false)}
              onPick={(next) => {
                onChange(next);
                setOpen(false);
              }}
            />
          </SafeAreaProvider>
        </Modal>
      ) : null}
    </View>
  );
}

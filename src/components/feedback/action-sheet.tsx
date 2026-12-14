import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons/icon';
import { colors } from '@/theme/tokens';

export type SheetAction = {
  label: string;
  onPress: () => void;
  variant: 'primary' | 'danger' | 'outline' | 'link';
};

type Props = {
  visible: boolean;
  title: string;
  message: string;
  points?: readonly string[];
  actions: readonly SheetAction[];
  /** Side by side suits a yes/no question; stacked suits a choice of ways forward. */
  layout?: 'row' | 'stack';
  onClose: () => void;
};

const BUTTONS: Record<SheetAction['variant'], { box: string; text: string }> = {
  primary: { box: 'bg-primary active:bg-primary-pressed', text: 'text-white' },
  danger: { box: 'bg-danger active:opacity-80', text: 'text-white' },
  outline: { box: 'border border-[#D1D5DB] bg-white active:bg-chip', text: 'text-ink' },
  link: { box: 'active:bg-chip', text: 'text-ink-soft' },
};

/** A short question or notice that slides up from the bottom and needs an answer. */
export function ActionSheet({
  visible,
  title,
  message,
  points,
  actions,
  layout = 'stack',
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();
  const row = layout === 'row';

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close"
          className="absolute inset-0 bg-black/45"
        />
        <View
          className="rounded-t-[24px] bg-white px-[20px] pt-[8px]"
          style={{ paddingBottom: insets.bottom + 20 }}
        >
          <View className="mb-[12px] h-1 w-10 self-center rounded-full bg-[#D1D5DB]" />
          <Text accessibilityRole="header" className="font-inter-semibold text-[18px] text-ink">
            {title}
          </Text>
          <Text className="pb-[16px] pt-[4px] font-inter text-[13px] leading-[19px] text-muted">
            {message}
          </Text>
          {points ? (
            <View className="gap-[10px] pb-[16px]">
              {points.map((point) => (
                <View key={point} className="flex-row items-center gap-[10px]">
                  <Icon name="check" size={16} color={colors.primary} strokeWidth={2.4} />
                  <Text className="flex-1 font-inter-medium text-[13px] text-ink">{point}</Text>
                </View>
              ))}
            </View>
          ) : null}
          <View className={row ? 'flex-row gap-[10px]' : 'gap-[8px]'}>
            {actions.map((action) => (
              <Pressable
                key={action.label}
                onPress={action.onPress}
                accessibilityRole="button"
                className={`h-[46px] items-center justify-center rounded-full px-[16px] ${
                  row ? 'flex-1' : ''
                } ${BUTTONS[action.variant].box}`}
              >
                <Text
                  className={`font-poppins-semibold text-[14px] ${BUTTONS[action.variant].text}`}
                >
                  {action.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

import { Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/icons/icon';
import { colors } from '@/theme/tokens';

type Props = { onOpen: () => void };

/** Quiet link at the bottom of the home page to the help, contact and legal pages. */
export function HelpLinks({ onOpen }: Props) {
  return (
    <View className="px-md pt-lg">
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        className="flex-row items-center gap-[12px] rounded-[16px] bg-surface px-md py-[14px] active:bg-chip"
      >
        <View className="h-9 w-9 items-center justify-center rounded-full bg-primary-light">
          <Icon name="chat" size={18} color={colors.primary} />
        </View>
        <View className="flex-1">
          <Text className="font-poppins-medium text-[14.5px] text-ink">Help & information</Text>
          <Text className="font-inter text-[12px] text-muted">
            FAQ, contact us, terms and privacy
          </Text>
        </View>
        <Icon name="chevron" size={18} color={colors.faint} />
      </Pressable>
    </View>
  );
}

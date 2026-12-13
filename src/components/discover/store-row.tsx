import { Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/icons/icon';
import { RemoteImage } from '@/components/media/remote-image';
import { colors } from '@/theme/tokens';
import type { StoreSummary } from '@/types/discover';

const VISIBLE_SERVICES = 3;

type Props = {
  store: StoreSummary;
  isSaved: boolean;
  onOpen: () => void;
  onToggleSave: () => void;
};

export function StoreRow({ store, isSaved, onOpen, onToggleSave }: Props) {
  const extra = store.services.length - VISIBLE_SERVICES;
  const title = store.title || store.name;

  return (
    <View className="flex-row items-start gap-[12px] rounded-[16px] border border-[#EEF0F3] p-[12px]">
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`Open ${title}`}
        className="flex-1 flex-row items-start gap-[12px]"
      >
        <View className="h-[56px] w-[56px] overflow-hidden rounded-[12px] bg-chip">
          <RemoteImage uri={store.logoUrl} label={`${title} logo`} iconSize={24} />
        </View>
        <View className="flex-1 gap-[3px]">
          <Text className="font-poppins-semibold text-[14.5px] text-ink" numberOfLines={1}>
            {title}
          </Text>
          {store.address ? (
            <Text className="font-inter text-[12px] text-muted" numberOfLines={1}>
              {store.address}
            </Text>
          ) : null}
          {store.services.length ? (
            <Text className="font-inter text-[12px] text-ink-soft" numberOfLines={2}>
              {store.services.slice(0, VISIBLE_SERVICES).join(' · ')}
              {extra > 0 ? ` +${extra}` : ''}
            </Text>
          ) : null}
        </View>
      </Pressable>
      <Pressable
        onPress={onToggleSave}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={isSaved ? `Remove ${title} from saved` : `Save ${title}`}
        accessibilityState={{ selected: isSaved }}
        className="h-9 w-9 items-center justify-center rounded-full bg-chip"
      >
        <Icon name="heart" size={18} color={isSaved ? colors.primary : colors.faint} />
      </Pressable>
    </View>
  );
}

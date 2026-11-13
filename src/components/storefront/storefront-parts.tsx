import { Pressable, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/icons/icon';
import { RemoteImage } from '@/components/media/remote-image';
import { colors } from '@/theme/tokens';
import type { Project } from '@/types/storefront';

/** A wrapped row of small labels (services, coverage area). */
export function Chips({ items }: { items: string[] }) {
  return (
    <View className="flex-row flex-wrap gap-[8px]">
      {items.map((item) => (
        <View key={item} className="rounded-full bg-chip px-[12px] py-[6px]">
          <Text className="font-inter-medium text-[12.5px] text-ink-soft">{item}</Text>
        </View>
      ))}
    </View>
  );
}

type ContactProps = { icon: IconName; text: string; onPress?: () => void };

/** One line of contact details; tappable when it can open something. */
export function ContactRow({ icon, text, onPress }: ContactProps) {
  const body = (
    <View className="flex-row items-center gap-[10px] py-[6px]">
      <Icon name={icon} size={16} color={colors.muted} />
      <Text
        className={`flex-1 font-inter text-[13.5px] ${onPress ? 'text-primary' : 'text-ink-soft'}`}
        numberOfLines={2}
      >
        {text}
      </Text>
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={text}>
      {body}
    </Pressable>
  );
}

/** A project tile: first photo, title, service and location. */
export function ProjectCard({ project, onPress }: { project: Project; onPress: () => void }) {
  const photo = project.imageUrls[0];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open project ${project.title}`}
      className="overflow-hidden rounded-[16px] border border-[#EEF0F3] bg-white active:bg-chip"
    >
      <View className="h-[160px] w-full bg-surface">
        <RemoteImage uri={photo} label={project.title} iconSize={34} />
      </View>
      <View className="gap-[3px] p-[12px]">
        <Text className="font-poppins-semibold text-[14.5px] text-ink" numberOfLines={2}>
          {project.title}
        </Text>
        {project.service ? (
          <Text className="font-inter text-[12.5px] text-ink-soft">{project.service}</Text>
        ) : null}
        {project.location ? (
          <Text className="font-inter text-[12px] text-muted" numberOfLines={1}>
            {project.location}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

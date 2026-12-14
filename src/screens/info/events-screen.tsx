import { FlatList, Linking, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SubmitButton } from '@/components/forms/submit-button';
import { EmptyState } from '@/components/listing/empty-state';
import { ListingHeader } from '@/components/listing/listing-header';
import { RemoteImage } from '@/components/media/remote-image';
import { Bone, SkeletonPulse } from '@/components/motion/bone';
import { FadeSwap } from '@/components/motion/fade-swap';
import { useEvents } from '@/hooks/use-content';
import { useGoBack } from '@/hooks/use-go-back';
import type { SunhubEvent } from '@/services/content/content-service';

function dateLabel(event: SunhubEvent): string {
  if (!event.month || !event.startDay) return '';
  const range =
    event.endDay && event.endDay !== event.startDay
      ? `${event.startDay}–${event.endDay}`
      : String(event.startDay);
  return `${event.month} ${range}`;
}

function EventCard({ event }: { event: SunhubEvent }) {
  return (
    <View className="overflow-hidden rounded-[18px] border border-[#EEF0F3] bg-white">
      <View className="h-[150px] w-full bg-chip">
        <RemoteImage uri={event.imageUrl} label={event.title} iconSize={40} />
      </View>
      <View className="gap-[6px] p-md">
        {dateLabel(event) ? (
          <Text className="font-inter-semibold text-[12px] uppercase text-primary">
            {dateLabel(event)}
          </Text>
        ) : null}
        <Text className="font-poppins-semibold text-[16px] leading-[22px] text-ink">
          {event.title}
        </Text>
        {event.organizer ? (
          <Text className="font-inter text-[12.5px] text-muted">{event.organizer}</Text>
        ) : null}
        {event.subtitle ? (
          <Text className="font-inter text-[13.5px] leading-[20px] text-ink-soft">
            {event.subtitle}
          </Text>
        ) : null}
        {event.registerUrl ? (
          <View className="pt-[6px]">
            <SubmitButton
              label="Register now"
              onPress={() => void Linking.openURL(event.registerUrl as string)}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}

/** Upcoming Sunhub webinars and events. */
export function EventsScreen() {
  const goBack = useGoBack();
  const insets = useSafeAreaInsets();
  const { events, isLoading, isRefreshing, error, retry } = useEvents();

  return (
    <View className="flex-1 bg-white">
      <ListingHeader title="Events" onBack={goBack} />
      {isLoading ? (
        <SkeletonPulse>
          <View className="gap-[14px] p-md">
            <Bone className="h-[230px] w-full rounded-[18px]" />
            <Bone className="h-[230px] w-full rounded-[18px]" />
          </View>
        </SkeletonPulse>
      ) : null}
      {error && !events.length ? (
        <EmptyState
          icon="bell"
          title="Could not load events"
          message={error}
          actionLabel="Try again"
          onAction={retry}
        />
      ) : null}
      {!isLoading && !error ? (
        <FadeSwap>
          <FlatList
            data={events}
            keyExtractor={(event) => event.id}
            renderItem={({ item }) => <EventCard event={item} />}
            refreshing={isRefreshing}
            onRefresh={retry}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: insets.bottom + 24 }}
            ListEmptyComponent={
              <EmptyState
                title="No upcoming events"
                message="Check back soon for webinars and demos."
              />
            }
          />
        </FadeSwap>
      ) : null}
    </View>
  );
}

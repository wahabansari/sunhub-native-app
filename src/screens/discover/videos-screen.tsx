import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { PagedList } from '@/components/account/paged-list';
import { ChoiceChips } from '@/components/forms/choice-chips';
import { TextField } from '@/components/forms/text-field';
import { ListingHeader } from '@/components/listing/listing-header';
import { RemoteImage } from '@/components/media/remote-image';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useVideoCategories, useVideos } from '@/hooks/use-discover';
import { useGoBack } from '@/hooks/use-go-back';
import type { Video } from '@/types/discover';
import { openMedia } from '@/utils/web-pages';

function VideoCard({ video }: { video: Video }) {
  return (
    <Pressable
      onPress={() => void openMedia(video.videoUrl)}
      accessibilityRole="button"
      accessibilityLabel={`Play ${video.title}`}
      className="gap-[8px]"
    >
      <View className="aspect-video w-full overflow-hidden rounded-[14px] bg-chip">
        <RemoteImage uri={video.thumbnailUrl} label={video.title} iconSize={36} />
      </View>
      <Text className="font-poppins-semibold text-[14.5px] text-ink">{video.title}</Text>
      <Text className="font-inter text-[12px] text-muted">
        {[video.category, video.duration].filter(Boolean).join(' · ')}
      </Text>
      {video.description ? (
        <Text className="font-inter text-[13px] text-ink-soft" numberOfLines={2}>
          {video.description}
        </Text>
      ) : null}
    </Pressable>
  );
}

/** Sunhub's video library; a video plays in the in-app browser. */
export function VideosScreen() {
  const goBack = useGoBack();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const categories = useVideoCategories();
  const videos = useVideos(categoryId, useDebouncedValue(search, 350));

  return (
    <View className="flex-1 bg-white">
      <ListingHeader title="Videos" onBack={goBack} />
      <View className="gap-[10px] px-md pt-[10px]">
        <TextField
          label="Search videos"
          icon="search"
          value={search}
          onChangeText={setSearch}
          placeholder="Video title"
          autoCorrect={false}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-[8px] pb-[6px]">
            {(categories.data ?? []).map((category) => (
              <ChoiceChips
                key={category.id}
                label=""
                options={[category.name]}
                selected={categoryId === category.id ? category.name : ''}
                onToggle={() => setCategoryId(categoryId === category.id ? '' : category.id)}
              />
            ))}
          </View>
        </ScrollView>
      </View>
      <PagedList
        data={videos.items}
        keyOf={(video) => video.id}
        renderItem={(video) => <VideoCard video={video} />}
        isLoading={videos.isLoading}
        isRefreshing={videos.isRefreshing}
        isLoadingMore={videos.isLoadingMore}
        error={videos.error}
        emptyTitle="No videos found"
        emptyMessage="Try another title or category."
        onLoadMore={videos.loadMore}
        onRefresh={videos.refresh}
      />
    </View>
  );
}

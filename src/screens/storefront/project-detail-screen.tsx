import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ScrollView,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConfirmRemove } from '@/components/account/account-parts';
import { useToast } from '@/components/feedback/toast';
import { FormBanner } from '@/components/forms/form-banner';
import { SubmitButton } from '@/components/forms/submit-button';
import { EmptyState } from '@/components/listing/empty-state';
import { ListingHeader } from '@/components/listing/listing-header';
import { ImagePlaceholder, RemoteImage } from '@/components/media/remote-image';
import { Bone, SkeletonPulse } from '@/components/motion/bone';
import { FadeSwap } from '@/components/motion/fade-swap';
import { toUserMessage } from '@/errors';
import { useAuth } from '@/hooks/use-auth';
import { useGoBack } from '@/hooks/use-go-back';
import { useDeleteProject, useProject } from '@/hooks/use-storefront';

const GALLERY_HEIGHT = 260;

function Gallery({ urls, title }: { urls: string[]; title: string }) {
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const onEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) =>
    setPage(Math.round(event.nativeEvent.contentOffset.x / width));

  if (!urls.length) {
    return (
      <View
        className="w-full items-center justify-center bg-surface"
        style={{ height: GALLERY_HEIGHT }}
      >
        <ImagePlaceholder label={title} iconSize={40} />
      </View>
    );
  }
  return (
    <View>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onEnd}
      >
        {urls.map((url) => (
          <View key={url} className="bg-surface" style={{ width, height: GALLERY_HEIGHT }}>
            <RemoteImage uri={url} label={title} iconSize={40} />
          </View>
        ))}
      </ScrollView>
      {urls.length > 1 ? (
        <View className="absolute bottom-[10px] right-[12px] rounded-full bg-ink/70 px-[10px] py-[3px]">
          <Text className="font-inter-medium text-[11.5px] text-white">
            {page + 1} / {urls.length}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <View className="gap-[2px]">
      <Text className="font-inter-medium text-[12px] uppercase tracking-[0.6px] text-muted">
        {label}
      </Text>
      <Text className="font-inter text-[14.5px] text-ink">{value}</Text>
    </View>
  );
}

/** One finished project: photos, what was done and where. The owner can edit or remove it. */
export function ProjectDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const toast = useToast();
  const goBack = useGoBack();
  const { state } = useAuth();
  const params = useLocalSearchParams<{ projectId?: string }>();
  const projectId = typeof params.projectId === 'string' ? params.projectId : undefined;
  const { project, isLoading, error, refresh } = useProject(projectId);
  const remove = useDeleteProject();
  const isOwner =
    state.status === 'authenticated' && Boolean(project) && state.user?.id === project?.sellerId;

  return (
    <View className="flex-1 bg-white">
      <ListingHeader title="Project" onBack={goBack} />
      {isLoading ? (
        <SkeletonPulse>
          <View className="gap-[14px]">
            <Bone className="h-[260px] w-full" />
            <View className="gap-[10px] p-md">
              <Bone className="h-[24px] w-[70%] rounded-full" />
              <Bone className="h-[60px] w-full rounded-[12px]" />
            </View>
          </View>
        </SkeletonPulse>
      ) : error && !project ? (
        <EmptyState
          icon="building"
          title="Could not load this project"
          message={error}
          actionLabel="Try again"
          onAction={refresh}
        />
      ) : !project ? (
        <EmptyState
          icon="building"
          title="Project not found"
          message="This project is no longer available."
          actionLabel="Back"
          onAction={goBack}
        />
      ) : (
        <FadeSwap>
          <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}>
            <Gallery urls={project.imageUrls} title={project.title} />
            <View className="gap-[16px] p-md">
              <Text className="font-poppins-semibold text-[20px] leading-[26px] text-ink">
                {project.title}
              </Text>
              <Fact label="Service" value={project.service} />
              <Fact label="Category" value={project.category} />
              <Fact label="Location" value={project.location} />
              <Fact label="Description" value={project.description} />
              {isOwner ? (
                <View className="gap-[10px] pt-[8px]">
                  {remove.error ? (
                    <FormBanner tone="error" message={toUserMessage(remove.error)} />
                  ) : null}
                  <SubmitButton
                    label="Edit project"
                    variant="outline"
                    onPress={() =>
                      router.push({
                        pathname: '/account/projects/[projectId]',
                        params: { projectId: project.id },
                      })
                    }
                  />
                  <ConfirmRemove
                    isBusy={remove.isPending}
                    onConfirm={() =>
                      remove.mutate(project.id, {
                        onSuccess: () => {
                          toast.show('Project removed', 'info');
                          goBack();
                        },
                      })
                    }
                  />
                </View>
              ) : null}
            </View>
          </ScrollView>
        </FadeSwap>
      )}
    </View>
  );
}

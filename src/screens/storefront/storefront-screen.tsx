import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InfoCard } from '@/components/account/account-parts';
import { SubmitButton } from '@/components/forms/submit-button';
import { EmptyState } from '@/components/listing/empty-state';
import { ListingHeader } from '@/components/listing/listing-header';
import { RemoteImage } from '@/components/media/remote-image';
import { Bone, SkeletonPulse } from '@/components/motion/bone';
import { FadeSwap } from '@/components/motion/fade-swap';
import { Chips, ContactRow, ProjectCard } from '@/components/storefront/storefront-parts';
import { useAuth } from '@/hooks/use-auth';
import { useSavedStores, useToggleSavedStore } from '@/hooks/use-discover';
import { useGoBack } from '@/hooks/use-go-back';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { useProjects, useStore } from '@/hooks/use-storefront';
import { colors } from '@/theme/tokens';
import { safeTrackingUrl } from '@/utils/links';
import { isValidEmail } from '@/utils/validation';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-[10px]">
      <Text accessibilityRole="header" className="font-poppins-semibold text-[16px] text-ink">
        {title}
      </Text>
      {children}
    </View>
  );
}

const open = (url: string) => void Linking.openURL(url).catch(() => undefined);

/** A seller's public storefront: who they are, what they do, where, and the projects they finished. */
export function StorefrontScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const goBack = useGoBack();
  const { state } = useAuth();
  const params = useLocalSearchParams<{ sellerId?: string }>();
  const sellerId = typeof params.sellerId === 'string' ? params.sellerId : undefined;
  const store = useStore(sellerId);
  const projects = useProjects(sellerId);
  const isOwner =
    state.status === 'authenticated' && Boolean(sellerId) && state.user?.id === sellerId;
  const data = store.store;
  const requireAuth = useRequireAuth();
  const saved = useSavedStores();
  const toggle = useToggleSavedStore();
  const isSaved = Boolean(data) && saved.stores.some((entry) => entry.id === data?.id);

  const toggleSaved = () =>
    requireAuth('Sign in to save stores and find them again later.', () => {
      if (data && !toggle.isPending) toggle.mutate({ storeId: data.id, wasSaved: isSaved });
    });
  const website = data ? safeTrackingUrl(data.website) : undefined;
  const phoneDigits = data?.phone.replace(/[^\d+]/g, '') ?? '';

  return (
    <View className="flex-1 bg-white">
      <ListingHeader
        title="Storefront"
        onBack={goBack}
        actions={
          data && !isOwner
            ? [
                {
                  icon: 'heart',
                  label: isSaved ? 'Remove from saved stores' : 'Save this store',
                  color: isSaved ? colors.primary : undefined,
                  onPress: toggleSaved,
                },
              ]
            : []
        }
      />
      {store.isLoading ? (
        <SkeletonPulse>
          <View className="gap-[14px] p-md">
            <Bone className="h-[150px] w-full rounded-[16px]" />
            <Bone className="h-[20px] w-[60%] rounded-full" />
            <Bone className="h-[80px] w-full rounded-[16px]" />
          </View>
        </SkeletonPulse>
      ) : store.error && !data ? (
        <EmptyState
          icon="building"
          title="Could not load this storefront"
          message={store.error}
          actionLabel="Try again"
          onAction={store.refresh}
        />
      ) : !data ? (
        <EmptyState
          icon="building"
          title="Storefront not available"
          message="This seller does not have a public storefront."
          actionLabel="Back"
          onAction={goBack}
        />
      ) : (
        <FadeSwap>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}
          >
            <View className="h-[150px] w-full bg-surface">
              <RemoteImage uri={data.coverUrl} label="Storefront cover" iconSize={40} />
            </View>
            <View className="gap-[22px] px-md">
              <View className="-mt-[34px] gap-[6px]">
                <View className="h-[68px] w-[68px] items-center justify-center overflow-hidden rounded-full border-2 border-white bg-chip">
                  <RemoteImage uri={data.logoUrl} label="Storefront logo" iconSize={28} />
                </View>
                <Text className="font-poppins-semibold text-[20px] leading-[26px] text-ink">
                  {data.title || data.name}
                </Text>
                {data.subtitle ? (
                  <Text className="font-inter text-[13.5px] text-ink-soft">{data.subtitle}</Text>
                ) : null}
              </View>
              {data.about ? (
                <Section title="About">
                  <Text className="font-inter text-[14px] leading-[21px] text-ink-soft">
                    {data.about}
                  </Text>
                </Section>
              ) : null}
              {data.vision ? (
                <Section title="Company vision">
                  <Text className="font-inter text-[14px] leading-[21px] text-ink-soft">
                    {data.vision}
                  </Text>
                </Section>
              ) : null}
              {data.services.length ? (
                <Section title="Services">
                  <Chips items={data.services} />
                </Section>
              ) : null}
              {data.coverage.length ? (
                <Section title="Coverage area">
                  <Chips items={data.coverage} />
                </Section>
              ) : null}
              <Section title="Contact">
                <InfoCard>
                  {phoneDigits ? (
                    <ContactRow
                      icon="phone"
                      text={data.phone}
                      onPress={() => open(`tel:${phoneDigits}`)}
                    />
                  ) : null}
                  {isValidEmail(data.email) ? (
                    <ContactRow
                      icon="mail"
                      text={data.email}
                      onPress={() => open(`mailto:${data.email}`)}
                    />
                  ) : null}
                  {website ? (
                    <ContactRow icon="search" text={data.website} onPress={() => open(website)} />
                  ) : null}
                  {data.address ? <ContactRow icon="pin" text={data.address} /> : null}
                </InfoCard>
              </Section>
              <Section title="Projects">
                {isOwner ? (
                  <SubmitButton
                    label="Add project"
                    variant="outline"
                    onPress={() =>
                      router.push({
                        pathname: '/account/projects/[projectId]',
                        params: { projectId: 'new' },
                      })
                    }
                  />
                ) : null}
                {projects.isLoading ? <Bone className="h-[200px] w-full rounded-[16px]" /> : null}
                {projects.error && !projects.projects.length ? (
                  <Text className="font-inter text-[13.5px] text-muted">{projects.error}</Text>
                ) : null}
                {!projects.isLoading && !projects.error && !projects.projects.length ? (
                  <Text className="font-inter text-[13.5px] text-muted">No projects yet.</Text>
                ) : null}
                {projects.projects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onPress={() =>
                      router.push({
                        pathname: '/project/[projectId]',
                        params: { projectId: project.id },
                      })
                    }
                  />
                ))}
              </Section>
            </View>
          </ScrollView>
        </FadeSwap>
      )}
    </View>
  );
}

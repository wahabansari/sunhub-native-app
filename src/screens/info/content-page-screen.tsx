import { useLocalSearchParams } from 'expo-router';
import { FlatList, Linking, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SubmitButton } from '@/components/forms/submit-button';
import { EmptyState } from '@/components/listing/empty-state';
import { ListingHeader } from '@/components/listing/listing-header';
import { contentPage, PRIVACY_EMAIL, type ContentBlock } from '@/constants/content-pages';
import { useGoBack } from '@/hooks/use-go-back';

const OPT_OUT_URL = `mailto:${PRIVACY_EMAIL}?subject=${encodeURIComponent(
  'Do not sell or share my information',
)}`;

function Block({ block }: { block: ContentBlock }) {
  if (block.type === 'h') {
    return (
      <Text
        accessibilityRole="header"
        className="pt-[6px] font-poppins-semibold text-[15.5px] leading-[22px] text-ink"
      >
        {block.text}
      </Text>
    );
  }
  if (block.type === 'li') {
    return (
      <View className="flex-row gap-[8px] pl-[4px]">
        <Text className="font-inter text-[14px] leading-[21px] text-muted">•</Text>
        <Text className="flex-1 font-inter text-[14px] leading-[21px] text-ink-soft">
          {block.text}
        </Text>
      </View>
    );
  }
  return <Text className="font-inter text-[14px] leading-[21px] text-ink-soft">{block.text}</Text>;
}

/** A company or legal page, read inside the app. */
export function ContentPageScreen() {
  const goBack = useGoBack();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ slug?: string }>();
  const page = contentPage(params.slug);

  return (
    <View className="flex-1 bg-white">
      <ListingHeader title={page?.title ?? 'Page'} onBack={goBack} />
      {page ? (
        <FlatList
          data={page.blocks}
          keyExtractor={(_, index) => String(index)}
          renderItem={({ item }) => <Block block={item} />}
          initialNumToRender={14}
          contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: insets.bottom + 24 }}
          ListFooterComponent={
            params.slug === 'do-not-sell' ? (
              <View className="pt-[10px]">
                <SubmitButton
                  label="Email an opt-out request"
                  onPress={() => void Linking.openURL(OPT_OUT_URL).catch(() => undefined)}
                />
              </View>
            ) : undefined
          }
        />
      ) : (
        <EmptyState
          icon="doc"
          title="Page not found"
          message="This page is not available."
          actionLabel="Back"
          onAction={goBack}
        />
      )}
    </View>
  );
}

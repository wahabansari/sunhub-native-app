import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons/icon';
import { EmptyState } from '@/components/listing/empty-state';
import { ListingHeader } from '@/components/listing/listing-header';
import { Bone, SkeletonPulse } from '@/components/motion/bone';
import { FadeSwap } from '@/components/motion/fade-swap';
import { useFaqs } from '@/hooks/use-content';
import { useGoBack } from '@/hooks/use-go-back';
import { colors } from '@/theme/tokens';

function Question({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);

  return (
    <View className="border-b border-[#EEF0F3]">
      <Pressable
        onPress={() => setOpen((value) => !value)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        className="min-h-[52px] flex-row items-center gap-sm py-[10px]"
      >
        <Text className="flex-1 font-poppins-medium text-[14px] leading-[20px] text-ink">
          {question}
        </Text>
        <View style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
          <Icon name="down" size={18} color={colors.faint} />
        </View>
      </Pressable>
      {open ? (
        <Text
          selectable
          className="pb-[14px] font-inter text-[13.5px] leading-[21px] text-ink-soft"
        >
          {answer}
        </Text>
      ) : null}
    </View>
  );
}

/** Frequently asked questions, grouped by category, with search. */
export function FaqScreen() {
  const goBack = useGoBack();
  const insets = useSafeAreaInsets();
  const { categories, isLoading, error, retry } = useFaqs();
  const [category, setCategory] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return categories
      .filter((entry) => !category || entry.id === category)
      .map((entry) => ({
        ...entry,
        faqs: needle
          ? entry.faqs.filter(
              (faq) =>
                faq.question.toLowerCase().includes(needle) ||
                faq.answer.toLowerCase().includes(needle),
            )
          : entry.faqs,
      }))
      .filter((entry) => entry.faqs.length);
  }, [categories, category, query]);

  return (
    <View className="flex-1 bg-white">
      <ListingHeader title="FAQ" onBack={goBack} />
      <View className="mx-md my-sm h-11 flex-row items-center gap-sm rounded-full bg-chip px-[14px]">
        <Icon name="search" size={16} color={colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search questions"
          placeholderTextColor={colors.faint}
          autoCorrect={false}
          accessibilityLabel="Search questions"
          className="flex-1 font-inter text-[14px] text-ink"
        />
      </View>
      {isLoading ? (
        <SkeletonPulse>
          <View className="gap-[12px] p-md">
            {[0, 1, 2, 3, 4].map((row) => (
              <Bone key={row} className="h-[18px] w-full rounded-full" />
            ))}
          </View>
        </SkeletonPulse>
      ) : null}
      {error && !categories.length ? (
        <EmptyState
          icon="bell"
          title="Could not load the FAQ"
          message={error}
          actionLabel="Try again"
          onAction={retry}
        />
      ) : null}
      {categories.length ? (
        <FadeSwap>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-sm px-md pb-sm"
            className="max-h-[48px] grow-0"
          >
            {[{ id: null, name: 'All' }, ...categories].map((entry) => {
              const on = entry.id === category;
              return (
                <Pressable
                  key={entry.id ?? 'all'}
                  onPress={() => setCategory(entry.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  className={`h-[36px] justify-center rounded-full border px-[14px] ${
                    on ? 'border-primary bg-primary-light' : 'border-[#D9DDE3] bg-white'
                  }`}
                >
                  <Text
                    className={`font-inter-medium text-[13px] ${on ? 'text-primary' : 'text-[#374151]'}`}
                  >
                    {entry.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 24 }}
          >
            {visible.length ? (
              visible.map((entry) => (
                <View key={entry.id} className="pt-[8px]">
                  <Text className="pb-[2px] font-poppins-semibold text-[15px] text-ink">
                    {entry.name}
                  </Text>
                  {entry.faqs.map((faq) => (
                    <Question key={faq.id} question={faq.question} answer={faq.answer} />
                  ))}
                </View>
              ))
            ) : (
              <EmptyState
                title="No matching questions"
                message="Try different words, or contact us."
              />
            )}
          </ScrollView>
        </FadeSwap>
      ) : null}
    </View>
  );
}

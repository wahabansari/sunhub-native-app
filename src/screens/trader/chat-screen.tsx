import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons/icon';
import { EmptyState } from '@/components/listing/empty-state';
import { Bone, SkeletonPulse } from '@/components/motion/bone';
import { useChatThread } from '@/hooks/use-trader';
import { AccountPage } from '@/screens/account/account-page';
import { colors } from '@/theme/tokens';
import type { ChatMessage } from '@/types/trader';

const MAX_LENGTH = 2000;

function timeOf(value?: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function Bubble({ message }: { message: ChatMessage }) {
  if (message.from === 'system') {
    return (
      <Text className="self-center px-md py-[4px] text-center font-inter text-[12px] text-muted">
        {message.text}
      </Text>
    );
  }
  const mine = message.from === 'me';

  return (
    <View
      className={`max-w-[82%] gap-[3px] rounded-[18px] px-[14px] py-[10px] ${
        mine ? 'self-end rounded-br-[6px] bg-primary' : 'self-start rounded-bl-[6px] bg-chip'
      } ${message.pending ? 'opacity-60' : ''}`}
    >
      {mine ? null : <Text className="font-inter-semibold text-[11px] text-primary">Sunhub</Text>}
      <Text
        selectable
        className={`font-inter text-[14px] leading-[20px] ${mine ? 'text-white' : 'text-ink'}`}
      >
        {message.text}
      </Text>
      <Text
        className={`self-end font-inter text-[10.5px] ${mine ? 'text-white/80' : 'text-muted'}`}
      >
        {message.pending ? 'Sending…' : timeOf(message.at)}
      </Text>
    </View>
  );
}

function ThreadSkeleton() {
  return (
    <SkeletonPulse>
      <View className="gap-[12px] p-md">
        <Bone className="h-[48px] w-[60%] rounded-[18px]" />
        <View className="items-end">
          <Bone className="h-[40px] w-[45%] rounded-[18px]" />
        </View>
        <Bone className="h-[64px] w-[70%] rounded-[18px]" />
      </View>
    </SkeletonPulse>
  );
}

/** The buyer's conversation with Sunhub about one negotiable deal. */
export function ChatScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ offerId?: string; role?: string }>();
  const role = params.role === 'seller' ? 'seller' : 'buyer';
  const offerId = typeof params.offerId === 'string' ? params.offerId : '';
  const thread = useChatThread(offerId, role);
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const [draft, setDraft] = useState('');
  const count = thread.messages.length;

  useEffect(() => {
    if (count > 0) setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 60);
  }, [count]);

  const submit = () => {
    const text = draft.trim();
    if (!text || thread.isSending) return;
    thread.send(text.slice(0, MAX_LENGTH));
    setDraft('');
  };

  return (
    <AccountPage
      title="Trader chat"
      role={role}
      actions={[
        {
          icon: 'bell',
          label: 'Text alerts',
          onPress: () =>
            router.push({ pathname: '/chat/sms/[offerId]', params: { offerId, role } }),
        },
      ]}
    >
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {thread.isLoading ? <ThreadSkeleton /> : null}
        {thread.error && !count ? (
          <EmptyState
            icon="bell"
            title="Could not load this chat"
            message={thread.error}
            actionLabel="Try again"
            onAction={thread.retry}
          />
        ) : null}
        {!thread.isLoading && !(thread.error && !count) ? (
          <FlatList
            ref={listRef}
            data={thread.messages}
            keyExtractor={(message) => message.id}
            renderItem={({ item }) => <Bubble message={item} />}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: 16, gap: 10, flexGrow: 1 }}
            ListHeaderComponent={
              thread.hasEarlier ? (
                <Pressable
                  onPress={thread.loadEarlier}
                  disabled={thread.isLoadingEarlier}
                  hitSlop={8}
                  accessibilityRole="button"
                  className="items-center pb-[6px]"
                >
                  <Text className="font-poppins-medium text-[12.5px] text-primary">
                    {thread.isLoadingEarlier ? 'Loading…' : 'Load earlier messages'}
                  </Text>
                </Pressable>
              ) : undefined
            }
            ListEmptyComponent={
              <EmptyState
                icon="chat"
                title="No messages yet"
                message="Say hello and tell us what you need. Sunhub will reply here."
              />
            }
          />
        ) : null}
        <View
          className="flex-row items-end gap-[10px] border-t border-[#EEF0F3] bg-white px-md pt-[10px]"
          style={{ paddingBottom: Math.max(insets.bottom, 10) + 4 }}
        >
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Write a message"
            placeholderTextColor={colors.faint}
            multiline
            maxLength={MAX_LENGTH}
            accessibilityLabel="Message"
            className="max-h-[110px] min-h-[44px] flex-1 rounded-[22px] bg-chip px-[16px] py-[10px] font-inter text-[14.5px] text-ink"
          />
          <Pressable
            onPress={submit}
            disabled={!draft.trim() || thread.isSending}
            accessibilityRole="button"
            accessibilityLabel="Send message"
            className={`h-[44px] w-[44px] items-center justify-center rounded-full bg-primary ${
              !draft.trim() ? 'opacity-40' : ''
            }`}
          >
            <Icon name="chevron" size={20} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </AccountPage>
  );
}

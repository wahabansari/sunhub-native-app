import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useFocusEffect, usePathname, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useToast } from '@/components/feedback/toast';
import { useSignInGate } from '@/contexts/sign-in-gate/sign-in-gate-context';
import { toUserMessage } from '@/errors';
import { useAuth } from '@/hooks/use-auth';
import { traderService } from '@/services/trader';
import { CHAT_PAGE_SIZE, type OfferListKind } from '@/services/trader/trader-service';
import { mergeMessages } from '@/services/trader/trader-mappers';
import type { ChatMessage, TraderRole } from '@/types/trader';

const POLL_MS = 5000;

/** The buyer's bids or purchases on negotiable deals, a page at a time. */
export function useTraderOffers(kind: OfferListKind, role: TraderRole = 'buyer') {
  const { state } = useAuth();
  const query = useInfiniteQuery({
    queryKey: ['account', 'trader', role, kind],
    queryFn: ({ pageParam }) => traderService.listOffers(kind, pageParam, role),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    enabled: state.status === 'authenticated',
  });

  return {
    items: query.data?.pages.flatMap((page) => page.items) ?? [],
    isLoading: query.isLoading,
    isRefreshing: query.isRefetching && !query.isFetchingNextPage,
    isLoadingMore: query.isFetchingNextPage,
    error: query.error ? toUserMessage(query.error) : null,
    loadMore: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
    },
    refresh: () => void query.refetch(),
  };
}

/**
 * Starts the chat for a deal ("Chat now" / "Make an offer") and opens it. Signed-out buyers are sent
 * to the login screen first and brought back to the deal afterwards.
 */
export function useStartChat() {
  const { state } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { ask } = useSignInGate();
  const client = useQueryClient();
  const toast = useToast();
  const busy = useRef(false);

  const mutation = useMutation({
    mutationFn: (listingId: string) => traderService.startChat(listingId),
    onSuccess: (offerId) => {
      void client.invalidateQueries({ queryKey: ['account', 'trader'] });
      router.push({ pathname: '/chat/[offerId]', params: { offerId } });
    },
    onError: (error) => toast.show(toUserMessage(error), 'error'),
    onSettled: () => {
      busy.current = false;
    },
  });

  return {
    isStarting: mutation.isPending,
    start: (listingId: string) => {
      if (state.status !== 'authenticated') {
        ask('Sign in to chat with the seller and make an offer.', pathname);
        return;
      }
      if (busy.current) return;
      busy.current = true;
      mutation.mutate(listingId);
    },
  };
}

/** True while this screen is the one the buyer is looking at. */
function useIsFocused(): boolean {
  const [focused, setFocused] = useState(true);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );
  return focused;
}

/**
 * One chat: the newest messages refresh every few seconds while the screen is open, older messages
 * load on request, and a sent message shows immediately and is replaced by the server's copy.
 */
export function useChatThread(offerId: string, role: TraderRole = 'buyer') {
  const client = useQueryClient();
  const toast = useToast();
  const focused = useIsFocused();
  const [older, setOlder] = useState<ChatMessage[]>([]);
  const [olderPage, setOlderPage] = useState(1);
  const [noMoreOlder, setNoMoreOlder] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [pending, setPending] = useState<ChatMessage[]>([]);
  const sequence = useRef(0);
  const key = ['account', 'chat', offerId] as const;

  const latest = useQuery({
    queryKey: key,
    queryFn: () => traderService.getMessages(offerId, 1, role),
    refetchInterval: focused ? POLL_MS : false,
  });

  const fromSunhub = (latest.data ?? []).filter((message) => message.from === 'sunhub').length;
  useEffect(() => {
    // Opening a chat, and every new reply while it is open, counts as read.
    if (fromSunhub > 0) void traderService.markRead(offerId).catch(() => undefined);
  }, [fromSunhub, offerId]);

  const send = useMutation({
    mutationFn: (text: string) => traderService.sendMessage(offerId, text),
    onMutate: (text) => {
      sequence.current += 1;
      const placeholder: ChatMessage = {
        id: `pending-${sequence.current}`,
        from: 'me',
        text,
        at: new Date().toISOString(),
        pending: true,
      };
      setPending((items) => [...items, placeholder]);
      return { placeholder };
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: key });
    },
    onError: (error) => toast.show(toUserMessage(error), 'error'),
    onSettled: (_data, _error, _text, context) => {
      setPending((items) => items.filter((item) => item.id !== context?.placeholder.id));
    },
  });

  const loadEarlier = async () => {
    if (loadingOlder || noMoreOlder) return;
    setLoadingOlder(true);
    try {
      const next = olderPage + 1;
      const page = await traderService.getMessages(offerId, next, role);
      setOlder((items) => mergeMessages(page, items));
      setOlderPage(next);
      if (page.length < CHAT_PAGE_SIZE) setNoMoreOlder(true);
    } catch (error) {
      toast.show(toUserMessage(error), 'error');
    } finally {
      setLoadingOlder(false);
    }
  };

  const newest = latest.data ?? [];
  return {
    messages: mergeMessages(older, newest, pending),
    isLoading: latest.isLoading,
    error: latest.error ? toUserMessage(latest.error) : null,
    retry: () => void latest.refetch(),
    isSending: send.isPending,
    send: (text: string) => send.mutate(text),
    hasEarlier: !noMoreOlder && newest.length >= CHAT_PAGE_SIZE,
    isLoadingEarlier: loadingOlder,
    loadEarlier: () => void loadEarlier(),
  };
}

export function useSaveSmsSettings(role: TraderRole) {
  const { state } = useAuth();
  return useMutation({
    mutationFn: ({
      offerId,
      mobile,
      enabled,
    }: {
      offerId: string;
      mobile: string;
      enabled: boolean;
    }) =>
      traderService.saveSmsSettings(offerId, {
        accountId: state.user?.id ?? '',
        role,
        mobile,
        enabled,
      }),
  });
}

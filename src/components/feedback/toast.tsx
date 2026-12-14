import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons/icon';
import { colors } from '@/theme/tokens';

type Tone = 'success' | 'error' | 'info';
export type ToastAction = { label: string; onPress: () => void };
type Toast = { id: number; message: string; tone: Tone; action?: ToastAction };

const VISIBLE_MS = 2600;
/** Longer when there is something to read carefully or to tap. */
const LONG_VISIBLE_MS = 3600;
/** Clears the sticky button bar that detail, cart and checkout screens keep at the bottom. */
const BOTTOM_OFFSET = 84;

const TONES: Record<Tone, { pill: string; badge: string; icon: string; text: string }> = {
  success: { pill: 'border-border bg-white', badge: 'bg-chip', icon: colors.ink, text: 'text-ink' },
  error: {
    pill: 'border-[#FECACA] bg-[#FEF2F2]',
    badge: 'bg-danger',
    icon: '#FFFFFF',
    text: 'text-danger',
  },
  info: { pill: 'border-send bg-send', badge: 'bg-white', icon: colors.send, text: 'text-white' },
};

type ToastApi = { show: (message: string, tone?: Tone, action?: ToastAction) => void };

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider.');
  return context;
}

function ToastView({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const insets = useSafeAreaInsets();
  const tone = TONES[toast.tone];
  const { action } = toast;

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 px-md"
      style={{ bottom: insets.bottom + BOTTOM_OFFSET }}
    >
      {/* Classes stay on plain views: the animated wrapper only moves them. */}
      <Animated.View entering={FadeInDown.duration(220)}>
        <View
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          className={`min-h-[48px] flex-row items-center gap-[10px] rounded-full border px-[8px] py-[6px] shadow-md ${tone.pill}`}
        >
          <View
            className={`h-[30px] w-[30px] items-center justify-center rounded-full ${tone.badge}`}
          >
            <Icon
              name={toast.tone === 'error' ? 'close' : 'check'}
              size={16}
              color={tone.icon}
              strokeWidth={2.6}
            />
          </View>
          <Text className={`flex-1 pr-[4px] font-inter-medium text-[14px] ${tone.text}`}>
            {toast.message}
          </Text>
          {action ? (
            <Pressable
              onPress={() => {
                onDismiss();
                action.onPress();
              }}
              hitSlop={8}
              accessibilityRole="button"
              className="h-[34px] items-center justify-center rounded-full px-[14px] active:bg-chip"
            >
              <Text className="font-poppins-semibold text-[13px] text-[#1D4ED8]">
                {action.label}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </Animated.View>
    </View>
  );
}

/** One short message at a time, shown above the screen and gone after a few seconds. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const counter = useRef(0);

  const dismiss = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setToast(null);
  }, []);

  const show = useCallback((message: string, tone: Tone = 'success', action?: ToastAction) => {
    if (timer.current) clearTimeout(timer.current);
    counter.current += 1;
    setToast({ id: counter.current, message, tone, action });
    const visibleFor = tone === 'error' || action ? LONG_VISIBLE_MS : VISIBLE_MS;
    timer.current = setTimeout(() => setToast(null), visibleFor);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const api = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toast ? <ToastView key={toast.id} toast={toast} onDismiss={dismiss} /> : null}
    </ToastContext.Provider>
  );
}

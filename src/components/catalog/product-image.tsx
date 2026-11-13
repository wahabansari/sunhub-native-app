import { View } from 'react-native';

import { RemoteImage } from '@/components/media/remote-image';

const BLEND_STYLE = { mixBlendMode: 'multiply' } as const;

type Props = {
  uri?: string;
  label: string;
  /** Space kept around the picture; `top` leaves room for a badge. */
  inset?: { top?: number; x?: number; bottom?: number };
  fallbackSize?: number;
  /** Multiplies the photo into a grey tile so white photo backgrounds vanish; unnecessary on white tiles. */
  blend?: boolean;
};

/**
 * Fills its (relatively positioned) parent and fits the picture inside it without distortion.
 * The picture multiplies with the tile colour, so white photo backgrounds disappear.
 */
export function ProductImage({ uri, label, inset, fallbackSize = 36, blend = true }: Props) {
  const padding = {
    paddingTop: inset?.top ?? 10,
    paddingHorizontal: inset?.x ?? 10,
    paddingBottom: inset?.bottom ?? 10,
  };

  return (
    <View className="absolute inset-0 items-center justify-center" style={padding}>
      <RemoteImage
        uri={uri}
        label={label}
        resizeMode="contain"
        style={blend ? BLEND_STYLE : undefined}
        iconSize={fallbackSize}
      />
    </View>
  );
}

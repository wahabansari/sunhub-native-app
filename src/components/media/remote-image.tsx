import { useState } from 'react';
import { Image, View, type ImageResizeMode, type ImageStyle, type StyleProp } from 'react-native';

import { Icon } from '@/components/icons/icon';
import { colors } from '@/theme/tokens';

const FILL = { width: '100%', height: '100%' } as const;

type Props = {
  /** The picture's address; missing means the item has no photo. */
  uri?: string;
  /** What the picture shows, read by screen readers. */
  label: string;
  resizeMode?: ImageResizeMode;
  /** Size and shape of the picture; it fills its parent by default. */
  style?: StyleProp<ImageStyle>;
  /** Size of the broken-picture icon shown instead of the photo. */
  iconSize?: number;
};

/** What stands in for a photo that is missing or failed to load. */
export function ImagePlaceholder({ label, iconSize = 32 }: { label: string; iconSize?: number }) {
  return (
    <View
      className="h-full w-full items-center justify-center"
      accessibilityRole="image"
      accessibilityLabel={`${label}: no photo available`}
    >
      <Icon name="imageOff" size={iconSize} color={colors.faint} strokeWidth={1.6} />
    </View>
  );
}

/**
 * A network picture that always shows something: the photo when it loads, and the broken-picture
 * placeholder when the item has no photo or the photo cannot be loaded.
 */
export function RemoteImage({ uri, label, resizeMode = 'cover', style, iconSize }: Props) {
  const [failedUri, setFailedUri] = useState<string | undefined>();

  if (!uri || failedUri === uri) return <ImagePlaceholder label={label} iconSize={iconSize} />;

  return (
    <Image
      source={{ uri }}
      style={[FILL, style]}
      resizeMode={resizeMode}
      resizeMethod="resize"
      fadeDuration={150}
      accessibilityLabel={label}
      onError={() => setFailedUri(uri)}
    />
  );
}

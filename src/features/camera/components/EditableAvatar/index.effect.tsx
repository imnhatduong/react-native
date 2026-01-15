import { memo, useState } from 'react';
import { Platform, TouchableOpacity, View } from 'react-native';

// Utils
import { cn } from '@/utils/cn';

// Icons
import { AddIcon } from '@/icons/AddIcon';
import { CancelIcon } from '@/icons/CancelIcon';

// Components
import { Avatar, AvatarProps } from '@/components/Avatar';

// Effect Hooks
import { usePickImageFromGallery } from '../../hooks/useCamera.effect';

type Size = 48 | 92 | 132 | 160;

interface EditableAvatarEffectProps extends AvatarProps {
  size?: Size;
  accessibilityHint?: string;
  initialSource?: string | null;
  onChangeImage?: (uri: string) => void;
}

// Button size configurations
const BUTTON_SIZE_MAP: Record<
  Size,
  {
    button: string;
    buttonPosition: string;
    iconSize: number;
  }
> = {
  48: {
    button: 'w-6 h-6',
    buttonPosition: 'bottom-0',
    iconSize: 24,
  },
  92: {
    button: 'w-7 h-7',
    buttonPosition: '-bottom-3.5',
    iconSize: 24,
  },
  132: {
    button: 'w-10 h-10',
    buttonPosition: 'bottom-0',
    iconSize: 24,
  },
  160: {
    button: 'w-12 h-12',
    buttonPosition: 'bottom-0',
    iconSize: 24,
  },
};

/**
 * EditableAvatar with Effect hooks
 *
 * Uses Effect-based hooks for camera operations instead of HOCs.
 *
 * @example
 * ```tsx
 * <EditableAvatarEffect
 *   initialSource={avatar}
 *   onChangeImage={(uri) => updateProfile(uri)}
 *   size={92}
 * />
 * ```
 */
export const EditableAvatarEffect = memo(
  ({
    size = 92,
    accessibilityHint,
    initialSource,
    onChangeImage,
    ...avatarProps
  }: EditableAvatarEffectProps) => {
    const [avatarUri, setAvatarUri] = useState<string | null>(
      initialSource || null,
    );
    const pickImage = usePickImageFromGallery();
    const hasAvatar = !!avatarUri;
    const buttonConfig = BUTTON_SIZE_MAP[size];

    // Accessibility labels
    const pickerButtonLabel = hasAvatar
      ? 'Remove profile picture'
      : 'Add profile picture';
    const pickerButtonHint =
      accessibilityHint ||
      (hasAvatar
        ? 'Tap to remove your profile picture'
        : 'Tap to select a profile picture');

    /**
     * Handle button press
     */
    const handleButtonPress = () => {
      if (hasAvatar) {
        setAvatarUri(null);
        onChangeImage?.('');
      } else {
        pickImage.mutate(undefined, {
          onSuccess: (uri) => {
            setAvatarUri(uri);
            onChangeImage?.(uri);
          },
          onError: (error) => {
            console.error('Failed to pick image:', error.message);
          },
        });
      }
    };

    return (
      <View className="relative items-center justify-center">
        {/* Pure Avatar Component */}
        <Avatar {...avatarProps} size={size} source={avatarUri} />

        {/* Picker Button Overlay */}
        <TouchableOpacity
          onPress={handleButtonPress}
          disabled={pickImage.isPending}
          className={cn(
            'rounded-full items-center justify-center absolute border border-white',
            buttonConfig.button,
            buttonConfig.buttonPosition,
            hasAvatar ? 'bg-red' : 'bg-primary',
          )}
          activeOpacity={0.8}
          accessible={true}
          accessibilityLabel={pickerButtonLabel}
          accessibilityRole="button"
          accessibilityHint={pickerButtonHint}
          accessibilityState={{
            disabled: pickImage.isPending,
            busy: pickImage.isPending,
          }}
          {...Platform.select({
            ios: {
              accessibilityTraits: ['button'],
            },
            android: {
              accessibilityComponentType: 'button',
            },
          })}
        >
          {hasAvatar ? (
            <CancelIcon
              width={buttonConfig.iconSize}
              height={buttonConfig.iconSize}
            />
          ) : (
            <AddIcon
              width={buttonConfig.iconSize}
              height={buttonConfig.iconSize}
            />
          )}
        </TouchableOpacity>
      </View>
    );
  },
);

EditableAvatarEffect.displayName = 'EditableAvatarEffect';

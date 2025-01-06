import { memo } from 'react';
import { Image, TouchableOpacity, View } from 'react-native';

// Components
import { Text } from '..';

// Styles
import { notificationItemStyles, notificationItemBaseStyles } from './styles';

interface NotificationItemProps {
  showIndicator?: boolean;
  image?: string;
  variant?: 'default' | 'primary' | 'secondary';
  title: string;
  message: string;
  isRead: boolean;
  onPress: () => void;
}

export const NotificationItem = memo(
  ({
    image,
    title,
    message,
    isRead,
    variant = 'default',
    showIndicator = false,
    onPress,
  }: NotificationItemProps) => (
    <TouchableOpacity
      testID="notification-item"
      disabled={variant === 'secondary'}
      activeOpacity={0.7}
      style={[
        notificationItemBaseStyles.container,
        notificationItemStyles[variant].container,
        !isRead && notificationItemBaseStyles.unReadContainer,
      ]}
      onPress={onPress}>
      {image && variant !== 'secondary' && (
        <Image
          testID="notification-image"
          source={{ uri: image }}
          resizeMode="cover"
          style={notificationItemBaseStyles.image}
        />
      )}
      <View style={notificationItemBaseStyles.content}>
        <Text
          variant="summary"
          size="xs"
          style={notificationItemStyles[variant].title}>
          {title}
        </Text>
        <Text
          variant="paragraph"
          size="xxs"
          style={notificationItemBaseStyles.message}>
          {message}
        </Text>
      </View>

      {!isRead && (
        <View style={notificationItemBaseStyles.tag}>
          <Text style={notificationItemBaseStyles.tagText}>New</Text>
        </View>
      )}

      {variant === 'secondary' && (
        <View style={notificationItemBaseStyles.tag}>
          <Text
            style={[
              notificationItemBaseStyles.tagText,
              notificationItemStyles[variant].tagText,
            ]}>
            HOT!
          </Text>
        </View>
      )}

      {showIndicator && (
        <View
          testID="notification-indicator"
          style={notificationItemBaseStyles.indicator}
        />
      )}
    </TouchableOpacity>
  ),
);

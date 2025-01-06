import { memo } from 'react';
import { Image, View } from 'react-native';

// Components
import { Text } from '..';

// Icons
import { StarIcon } from '@/assets/icons';

// Utils
import { formatDate } from '@/utils';

// Styles
import { colors } from '@/themes';
import { reviewProductItemStyles } from './styles';

interface ReviewProductItemProps {
  voting?: number;
  avatar: string;
  userName: string;
  createdDate: string;
  content: string;
}

export const ReviewProductItem = memo(
  ({
    userName,
    createdDate,
    voting = 0,
    content,
    avatar,
  }: ReviewProductItemProps) => (
    <View style={reviewProductItemStyles.container}>
      <View style={reviewProductItemStyles.content}>
        <View style={reviewProductItemStyles.header}>
          <Text variant="label">{userName}</Text>
          <Text
            variant="paragraph"
            size="xs"
            style={reviewProductItemStyles.date}>
            {formatDate(createdDate)}
          </Text>
        </View>
        <View style={reviewProductItemStyles.rating}>
          {[...Array(5)].map((_, index) => (
            <StarIcon
              testID="star-icon"
              key={index}
              width={16}
              height={16}
              color={index < voting ? colors.warning : colors.gray}
            />
          ))}
        </View>
        <Text variant="paragraph">{content}</Text>
      </View>
      <Image
        source={{ uri: avatar }}
        style={reviewProductItemStyles.avatar}
        resizeMode="cover"
      />
    </View>
  ),
);

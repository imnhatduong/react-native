import { memo } from 'react';
import { Image, View } from 'react-native';

// Components
import { Text } from '..';

// Icons
import { StarIcon } from '@/assets/icons';

// Styles
import { productReviewCardStyles } from './styles';

interface ProductReviewCardProps {
  title: string;
  image: string;
  rating: number;
  totalReviews: number;
}

export const ProductReviewCard = memo(
  ({ title, image, rating, totalReviews }: ProductReviewCardProps) => (
    <View style={productReviewCardStyles.container}>
      <Image
        testID="notification-image"
        source={{ uri: image }}
        resizeMode="cover"
        style={productReviewCardStyles.image}
      />
      <View style={productReviewCardStyles.content}>
        <Text variant="paragraph">{title}</Text>
        <View style={productReviewCardStyles.rating}>
          <StarIcon width={20} height={20} />
          <Text
            variant="summary"
            size="xxl"
            style={productReviewCardStyles.ratingText}>
            {rating}
          </Text>
        </View>
        <Text variant="label" size="md">
          {totalReviews} reviews
        </Text>
      </View>
    </View>
  ),
);

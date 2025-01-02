import { memo } from 'react';
import { View, TouchableOpacity, ImageBackground } from 'react-native';

// Components
import { Text } from '..';

// Icons
import { ShoppingBagIcon } from '@/assets/icons';

// Styles
import { colors } from '@/themes';
import { productCardStyles } from './styles';

interface ProductCardProps {
  title: string;
  price: number;
  image: string;
  onPress: () => void;
}

export const ProductCard = memo(
  ({ title, price, image, onPress }: ProductCardProps) => {
    return (
      <TouchableOpacity
        testID="product-card"
        activeOpacity={0.8}
        onPress={onPress}
        style={productCardStyles.card}>
        <ImageBackground
          testID="product-image"
          source={{ uri: image }}
          style={productCardStyles.image}
          resizeMode="cover">
          <TouchableOpacity
            testID="shopping-bag-button"
            activeOpacity={0.8}
            style={productCardStyles.shoppingBagContainer}>
            <ShoppingBagIcon color={colors.light} />
          </TouchableOpacity>
        </ImageBackground>

        <View style={productCardStyles.contentContainer}>
          <Text variant="paragraph" style={productCardStyles.title}>
            {title}
          </Text>
          <Text variant="label" style={productCardStyles.price}>
            $ {price.toFixed(2)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  },
);

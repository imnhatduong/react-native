import { memo } from 'react';
import { Image, View, TouchableOpacity } from 'react-native';

// Components
import { Quantity, Text, Button } from '..';

// Icons
import { ShoppingBagIcon, XCircleIcon } from '@/assets/icons';

// Styles
import { productInfoItemStyles } from './styles';

// Utils
import { formatCurrency } from '@/utils';

interface ProductInfoItemProps {
  showIndicator?: boolean;
  quantity?: number;
  maxQuantity?: number;
  onAddToCart?: () => void;
  onQuantityChange?: (quantity: number) => void;
  title: string;
  image: string;
  price: number;
  onPress: () => void;
}

export const ProductInfoItem = memo(
  ({
    showIndicator = false,
    title,
    image,
    price,
    quantity,
    maxQuantity,
    onAddToCart,
    onQuantityChange,
    onPress,
  }: ProductInfoItemProps) => (
    <TouchableOpacity
      testID="product-info-item"
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        productInfoItemStyles.container,
        showIndicator && productInfoItemStyles.containerBorder,
      ]}>
      <Image
        testID="product-info-image"
        source={{ uri: image }}
        resizeMode="cover"
        style={productInfoItemStyles.image}
      />
      <View style={productInfoItemStyles.content}>
        <View style={productInfoItemStyles.info}>
          <View style={productInfoItemStyles.infoHeader}>
            <Text variant="label" style={productInfoItemStyles.title}>
              {title}
            </Text>
            <Text variant="summary" size="sm">
              {formatCurrency(price)}
            </Text>
          </View>
          {quantity && (
            <Quantity
              value={quantity}
              maxQuantity={maxQuantity}
              onValueChange={onQuantityChange}
            />
          )}
        </View>

        <View style={productInfoItemStyles.action}>
          <Button variant="link" style={productInfoItemStyles.closeButton}>
            <XCircleIcon />
          </Button>
          {onAddToCart && (
            <Button
              testID="shopping-bag-button"
              variant="link"
              style={productInfoItemStyles.shoppingBagButton}
              onPress={onAddToCart}>
              <ShoppingBagIcon />
            </Button>
          )}
        </View>
      </View>
    </TouchableOpacity>
  ),
);

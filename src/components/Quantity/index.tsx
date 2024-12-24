import { memo, useState, useCallback, useMemo } from 'react';
import { View, TouchableOpacity } from 'react-native';

// Components
import { Text } from '..';

// Icons
import { SmallLineIcon, SmallPlusIcon } from '@/assets/icons';

// Styles
import { quantityStyles } from './styles';

interface QuantityProps {
  value?: number;
  onValueChange?: (value: number) => void;
  maxQuantity?: number;
}

export const Quantity = memo(
  ({ value = 0, onValueChange, maxQuantity }: QuantityProps) => {
    const [quantity, setQuantity] = useState(value);

    const handleDecrease = useCallback(() => {
      if (quantity > 0) {
        const newValue = quantity - 1;
        setQuantity(newValue);
        onValueChange?.(newValue);
      }
    }, [quantity, onValueChange]);

    const handleIncrease = useCallback(() => {
      if (!maxQuantity || quantity < maxQuantity) {
        const newValue = quantity + 1;
        setQuantity(newValue);
        onValueChange?.(newValue);
      }
    }, [quantity, maxQuantity, onValueChange]);

    const formatQuantity = useCallback((num: number) => {
      return num.toString().padStart(2, '0');
    }, []);

    const formattedQuantity = useMemo(
      () => formatQuantity(quantity),
      [quantity, formatQuantity],
    );

    const plusButtonStyle = useMemo(
      () => [
        quantityStyles.button,
        maxQuantity
          ? quantity >= maxQuantity && quantityStyles.buttonDisabled
          : {},
      ],
      [quantity, maxQuantity],
    );

    const minusButtonStyle = useMemo(
      () => [
        quantityStyles.button,
        quantity === 0 && quantityStyles.buttonDisabled,
      ],
      [quantity],
    );

    return (
      <View testID="quantity" style={quantityStyles.container}>
        <TouchableOpacity
          testID="increase-button"
          style={plusButtonStyle}
          disabled={maxQuantity ? quantity >= maxQuantity : false}
          onPress={handleIncrease}>
          <SmallPlusIcon />
        </TouchableOpacity>

        <Text size="md" variant="label" style={quantityStyles.quantity}>
          {formattedQuantity}
        </Text>

        <TouchableOpacity
          testID="decrease-button"
          style={minusButtonStyle}
          disabled={quantity === 0}
          onPress={handleDecrease}>
          <SmallLineIcon />
        </TouchableOpacity>
      </View>
    );
  },
);

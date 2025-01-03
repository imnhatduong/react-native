import { memo, useMemo } from 'react';
import { View } from 'react-native';

// Components
import { Text } from '..';

// Utils
import { formatCurrency } from '@/utils';

// Styles
import { orderInfoStyles } from './styles';

interface OrderInfoProps {
  discount?: number;
  order: number;
  delivery: number;
}

interface OrderLineItemProps {
  label: string;
  value: number;
  isDiscount?: boolean;
  isTotal?: boolean;
}

const OrderLineItem = ({
  label,
  value,
  isDiscount,
  isTotal = false,
}: OrderLineItemProps) => (
  <View style={orderInfoStyles.info}>
    <Text variant="paragraph" size="md" style={orderInfoStyles.label}>
      {label}:
    </Text>
    <Text variant={isTotal ? 'summary' : 'label'} size="md">
      {isDiscount ? '-' : ''}
      {formatCurrency(value)}
    </Text>
  </View>
);

export const OrderInfo = memo(
  ({ discount = 0, order, delivery }: OrderInfoProps) => {
    const total = useMemo(
      () => order + delivery - discount,
      [order, delivery, discount],
    );

    const orderItems = useMemo(
      () => [
        { label: 'Order', value: order },
        { label: 'Delivery', value: delivery },
        ...(discount > 0
          ? [{ label: 'Discount', value: discount, isDiscount: true }]
          : []),
        { label: 'Total', value: total, isTotal: true },
      ],
      [order, delivery, discount, total],
    );

    return (
      <View style={orderInfoStyles.container}>
        {orderItems.map(({ label, value, isDiscount, isTotal }) => (
          <OrderLineItem
            key={label}
            label={label}
            value={value}
            isDiscount={isDiscount}
            isTotal={isTotal}
          />
        ))}
      </View>
    );
  },
);

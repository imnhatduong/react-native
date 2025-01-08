import { memo } from 'react';
import { View } from 'react-native';

// Components
import { Button, Text } from '..';

// Utils
import { formatCurrency, formatDate } from '@/utils';

// Interfaces
import { OrderStatus } from '@/interfaces';

// Styles
import { orderCardStatusStyles, orderCardStyles } from './styles';

interface OrderCardProps {
  title: string;
  createdDate: string;
  quantity: number;
  totalAmount: number;
  status: OrderStatus;
  onDetailOrder: () => void;
}

const InfoItem = ({ label, value }: { label: string; value: string }) => (
  <View style={orderCardStyles.item}>
    <Text variant="label" style={orderCardStyles.label}>
      {label}:&nbsp;
    </Text>
    <Text variant="summary" size="sm" style={orderCardStyles.summary}>
      {value}
    </Text>
  </View>
);

export const OrderCard = memo(
  ({
    title,
    createdDate,
    quantity,
    totalAmount,
    status,
    onDetailOrder,
  }: OrderCardProps) => {
    const formattedQuantity = quantity.toString().padStart(2, '0');

    return (
      <View style={orderCardStyles.container}>
        <View style={orderCardStyles.title}>
          <Text variant="label" size="sm">
            {title}
          </Text>
          <Text variant="paragraph" style={orderCardStyles.date}>
            {formatDate(createdDate)}
          </Text>
        </View>
        <View>
          <View style={orderCardStyles.info}>
            <InfoItem label="Quantity" value={formattedQuantity} />
            <InfoItem
              label="Total Amount"
              value={formatCurrency(totalAmount, false)}
            />
          </View>
          <View style={orderCardStyles.action}>
            <Button
              size="sm"
              style={orderCardStyles.button}
              textStyle={orderCardStyles.buttonText}
              onPress={onDetailOrder}>
              Detail
            </Button>
            <Text
              variant="label"
              size="sm"
              style={orderCardStatusStyles[status].text}>
              {status}
            </Text>
          </View>
        </View>
      </View>
    );
  },
);

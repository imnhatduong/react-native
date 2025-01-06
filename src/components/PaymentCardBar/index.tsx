import { memo } from 'react';
import { View } from 'react-native';

// Components
import { Button, Text } from '..';

// Icons
import { EditIcon, MasterCardLightIcon } from '@/assets/icons';

// Styles
import { paymentCardBarStyles } from './styles';
import { formatCardNumber } from '@/utils';
import { colors } from '@/themes';

interface PaymentCardBarProps {
  disabled?: boolean;
  cardNumber: string;
  onEdit: () => void;
}

export const PaymentCardBar = memo(
  ({ disabled = false, cardNumber, onEdit }: PaymentCardBarProps) => (
    <View style={paymentCardBarStyles.container}>
      <View style={paymentCardBarStyles.header}>
        <Text
          testID="name"
          variant="label"
          size="md"
          style={paymentCardBarStyles.name}>
          Payment
        </Text>
        <Button
          disabled={disabled}
          testID="edit-button"
          variant="link"
          style={[
            paymentCardBarStyles.editButton,
            disabled && paymentCardBarStyles.disabledEditButton,
          ]}
          onPress={onEdit}>
          <EditIcon
            width={24}
            height={24}
            color={disabled ? colors.text.secondary : colors.primary}
          />
        </Button>
      </View>
      <View style={paymentCardBarStyles.content}>
        <View style={paymentCardBarStyles.card}>
          <MasterCardLightIcon />
        </View>
        <Text
          testID="card-number"
          variant="label"
          style={paymentCardBarStyles.cardNumber}>
          {formatCardNumber(cardNumber)}
        </Text>
      </View>
    </View>
  ),
);

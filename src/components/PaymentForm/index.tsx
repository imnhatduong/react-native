import { useForm } from 'react-hook-form';
import { Image, View } from 'react-native';

// Components
import { Button, InputController } from '..';

// Styles
import { paymentFormStyles } from './styles';
import { VALIDATIONS } from '@/constants';

interface PaymentFormProps {}

interface PaymentFormValues {
  cardHolderName?: string;
  cardNumber?: string;
  cvv?: string;
  expirationDate?: string;
}

export const PaymentForm = ({}: PaymentFormProps) => {
  const { control, clearErrors } = useForm<PaymentFormValues>({
    defaultValues: {
      cardHolderName: '',
      cardNumber: '',
      cvv: '',
      expirationDate: '',
    },
  });

  return (
    <View style={paymentFormStyles.container}>
      <View style={paymentFormStyles.form}>
        <Image
          testID="card-image"
          source={require('@/assets/images/NewCard.png')}
          style={paymentFormStyles.cardImage}
          resizeMode="cover"
        />

        <InputController
          testID="cardholder-name-input"
          name="cardHolderName"
          control={control}
          label="CardHolder Name"
          variant="default"
          placeholder="Ex: Bruno Pham"
          rules={VALIDATIONS.cardHolderName}
          clearErrors={clearErrors}
        />

        <InputController
          testID="card-number-input"
          name="cardNumber"
          control={control}
          label="Card Number"
          variant="default"
          keyboardType="numeric"
          placeholder="**** **** **** ****"
          rules={VALIDATIONS.cardNumber}
          clearErrors={clearErrors}
        />

        <View style={paymentFormStyles.subForm}>
          <View style={paymentFormStyles.subFormItem}>
            <InputController
              testID="cvv-input"
              name="cvv"
              control={control}
              label="CVV"
              variant="default"
              keyboardType="numeric"
              placeholder="Ex: 123"
              rules={VALIDATIONS.cvv}
              clearErrors={clearErrors}
            />
          </View>

          <View style={paymentFormStyles.subFormItem}>
            <InputController
              testID="expiration-date-input"
              name="expirationDate"
              control={control}
              label="Expiration Date"
              variant="default"
              keyboardType="numeric"
              placeholder="mm/yy"
              rules={VALIDATIONS.expirationDate}
              clearErrors={clearErrors}
            />
          </View>
        </View>
      </View>
      <Button variant="primary" style={paymentFormStyles.submitButton}>
        ADD NEW CARD
      </Button>
    </View>
  );
};

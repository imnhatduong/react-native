import { useForm } from 'react-hook-form';
import { View } from 'react-native';

// Components
import { Button, InputController, SelectInput, AutocompleteAddress } from '..';

// Styles
import { shippingAddressFormStyles } from './styles';
import { VALIDATIONS } from '@/constants';

interface ShippingAddressFormProps {}

interface ShippingAddressFormValues {
  fullName?: string;
  address?: string;
  zipCode?: string;
  country?: string;
  city?: string;
  district?: string;
}

export const ShippingAddressForm = ({}: ShippingAddressFormProps) => {
  const { control, clearErrors } = useForm<ShippingAddressFormValues>({
    defaultValues: {
      fullName: '',
      address: '',
      zipCode: '',
      country: '',
      city: '',
      district: '',
    },
  });

  return (
    <View style={shippingAddressFormStyles.container}>
      <View style={shippingAddressFormStyles.form}>
        <InputController
          testID="fullName"
          name="fullName"
          control={control}
          label="Full Name"
          variant="default"
          placeholder="Ex: Bruno Pham"
          rules={VALIDATIONS.fullName}
          clearErrors={clearErrors}
        />

        <AutocompleteAddress
          testID="address"
          name="address"
          control={control}
          label="Address"
          variant="default"
          placeholder="Ex: 25 Robert Latouche Street"
          rules={VALIDATIONS.address}
          clearErrors={clearErrors}
          style={shippingAddressFormStyles.address}
        />

        <InputController
          testID="zip-code"
          name="zipCode"
          control={control}
          label="Zipcode (Postal Code)"
          variant="default"
          keyboardType="numeric"
          placeholder="Ex: 12345 or 12345-6789"
          rules={VALIDATIONS.zipCode}
          clearErrors={clearErrors}
        />

        <SelectInput
          type="country"
          testID="country"
          name="country"
          control={control}
          label="Country"
          variant="default"
          placeholder="Select Country"
          rules={VALIDATIONS.country}
          clearErrors={clearErrors}
          style={shippingAddressFormStyles.country}
        />

        <SelectInput
          type="city"
          testID="city"
          name="city"
          control={control}
          label="City"
          variant="default"
          placeholder="Select City"
          rules={VALIDATIONS.city}
          clearErrors={clearErrors}
        />

        <SelectInput
          type="district"
          testID="district"
          name="district"
          control={control}
          label="District"
          variant="default"
          placeholder="Select District"
          rules={VALIDATIONS.district}
          clearErrors={clearErrors}
        />
      </View>
      <Button variant="primary" style={shippingAddressFormStyles.submitButton}>
        SAVE ADDRESS
      </Button>
    </View>
  );
};

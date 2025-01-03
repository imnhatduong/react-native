import { StyleSheet } from 'react-native';

// Themes
import { colors } from '@/themes';

export const shippingAddressFormStyles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 20,
    paddingVertical: 25,
    backgroundColor: colors.light,
  },
  form: {
    gap: 20,
    marginBottom: 105,
  },
  address: {
    zIndex: 10,
  },
  country: {
    zIndex: 9,
  },
  submitButton: {
    marginTop: 40,
    marginBottom: 30,
  },
});

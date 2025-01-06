import { StyleSheet } from 'react-native';

// Themes
import { colors } from '@/themes';

export const paymentFormStyles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 20,
    paddingVertical: 25,
    backgroundColor: colors.light,
    justifyContent: 'space-between',
  },
  form: {
    gap: 20,
    marginBottom: 105,
  },
  cardImage: {
    width: '100%',
    marginBottom: 10,
  },
  subForm: {
    flexDirection: 'row',
    gap: 20,
  },
  subFormItem: {
    flex: 1,
  },
  submitButton: {
    marginTop: 40,
    marginBottom: 30,
  },
});

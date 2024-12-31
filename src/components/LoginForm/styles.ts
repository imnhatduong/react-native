import { StyleSheet } from 'react-native';

// Themes
import { colors } from '@/themes';

export const loginFormStyles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 15,
    paddingVertical: 35,
    backgroundColor: colors.light,
    shadowColor: colors.shadow.secondary,
    shadowOffset: {
      width: 0,
      height: 7,
    },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 12,
  },
  form: {
    gap: 35,
    marginBottom: 35,
  },
  linkButton: {
    padding: 0,
  },
  submitButton: {
    marginTop: 40,
    marginBottom: 30,
  },
});

import { StyleSheet } from 'react-native';

import { colors } from '@/themes';

export const quantityStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  button: {
    height: 30,
    width: 30,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.sky,
    borderRadius: 6,
  },
  buttonDisabled: {
    backgroundColor: colors.disabled.primary,
    color: colors.text.secondary,
  },
  quantity: {
    textAlign: 'center',
    paddingHorizontal: 15,
    letterSpacing: 0.5,
  },
});

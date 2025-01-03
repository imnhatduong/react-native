import { StyleSheet } from 'react-native';
import { colors, fontSizes, fontsFamily } from '@/themes';

export const discountCodeStyles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
    height: 44,
  },
  input: {
    borderRadius: 10,
    backgroundColor: colors.background.reversal,
    fontFamily: fontsFamily.semiBold,
    fontSize: fontSizes.sm,
    paddingHorizontal: 20,
    shadowColor: colors.shadow.secondary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 40,
    elevation: 8,
  },
  button: {
    position: 'absolute',
    backgroundColor: colors.primary,
    right: 0,
    bottom: 0,
    padding: 0,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    width: 44,
    zIndex: 10,
  },
});

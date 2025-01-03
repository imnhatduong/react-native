import { StyleSheet } from 'react-native';
import { colors, fontsFamily } from '@/themes';

export const orderInfoStyles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: colors.background.reversal,
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 8,
    shadowColor: colors.shadow.secondary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 40,
    elevation: 8,
    gap: 15,
  },
  info: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    color: colors.text.secondary,
  },
  content: {
    fontFamily: fontsFamily.bold,
  },
});

import { StyleSheet } from 'react-native';
import { colors } from '@/themes';

export const productInfoItemStyles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: 12,
    flexDirection: 'row',
    backgroundColor: colors.background.reversal,
    gap: 20,
  },
  containerBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.stroke,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 10,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  closeButton: {
    padding: 0,
  },
  shoppingBagButton: {
    height: 34,
    width: 34,
    padding: 0,
    borderRadius: 10,
    backgroundColor: colors.background.sky,
  },
  info: {
    justifyContent: 'space-between',
  },
  infoHeader: {
    gap: 6,
  },
  title: {
    color: colors.gray,
  },
  action: {
    justifyContent: 'space-between',
  },
});

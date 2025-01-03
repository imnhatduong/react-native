import { StyleSheet } from 'react-native';
import { colors, lineHeights } from '@/themes';

export const shippingAddressItemStyles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: colors.background.reversal,
    borderRadius: 8,
    shadowColor: colors.shadow.secondary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 40,
    elevation: 8,
  },
  title: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: colors.stroke,
    paddingTop: 15,
    paddingBottom: 10,
    paddingHorizontal: 20,
  },
  editButton: {
    padding: 0,
  },
  addressWrapper: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
  },
  address: {
    lineHeight: lineHeights.md,
    color: colors.text.secondary,
  },
});

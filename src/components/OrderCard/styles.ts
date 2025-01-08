import { StyleSheet, TextStyle } from 'react-native';
import { colors, fontSizes } from '@/themes';
import { OrderStatus } from '@/interfaces';

export const orderCardStatusStyles: Record<
  OrderStatus,
  Record<string, TextStyle>
> = {
  [OrderStatus.DELIVERED]: StyleSheet.create({
    text: {
      color: colors.success,
    },
  }),
  [OrderStatus.PROCESSING]: StyleSheet.create({
    text: {
      color: colors.warning,
    },
  }),
  [OrderStatus.CANCELLED]: StyleSheet.create({
    text: {
      color: colors.error,
    },
  }),
};

export const orderCardStyles = StyleSheet.create({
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
    padding: 15,
    paddingBottom: 10,
    paddingLeft: 21,
  },
  date: {
    color: colors.text.secondary,
  },
  info: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    paddingLeft: 21,
    paddingRight: 13,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    color: colors.text.secondary,
    lineHeight: 22,
  },
  summary: {
    lineHeight: 22,
  },
  action: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 15,
    paddingBottom: 20,
    paddingRight: 15,
  },
  button: {
    borderRadius: 4,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    paddingHorizontal: 28,
  },
  buttonText: {
    fontSize: fontSizes.sm,
    lineHeight: 22,
  },
});

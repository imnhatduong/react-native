import { StyleSheet } from 'react-native';
import { colors } from '@/themes';

export const paymentCardBarStyles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    color: colors.text.foreGround,
  },
  editButton: {
    padding: 0,
  },
  disabledEditButton: {
    backgroundColor: 'transparent',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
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
    gap: 16,
  },
  card: {
    paddingHorizontal: 16,
    paddingVertical: 6,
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
  cardNumber: {
    letterSpacing: 0.15,
  },
});

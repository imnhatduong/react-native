import { StyleSheet } from 'react-native';
import { colors } from '@/themes';

export const infoBarStyles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.background.reversal,
    paddingVertical: 18,
    paddingLeft: 20,
    paddingRight: 10,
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
  content: {
    gap: 5,
  },
});

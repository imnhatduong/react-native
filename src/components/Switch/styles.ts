import { StyleSheet } from 'react-native';
import { colors } from '@/themes';

export const switchStyles = StyleSheet.create({
  track: {
    width: 40,
    height: 24,
    borderRadius: 15,
    padding: 2,
  },
  trackActive: {
    backgroundColor: colors.success,
  },
  trackInactive: {
    backgroundColor: '#E6E6E6',
  },
  trackDisabled: {
    backgroundColor: '#E6E6E633',
  },
  thumb: {
    width: 20,
    height: 20,
    borderRadius: 100,
    backgroundColor: colors.light,
  },
});

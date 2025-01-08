import { StyleSheet } from 'react-native';
import { colors } from '@/themes';

export const helpCenterSettingStyles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 15,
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
  form: {
    marginBottom: 35,
  },
  item: {
    borderRadius: 4,
  },
});

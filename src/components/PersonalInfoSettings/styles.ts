import { StyleSheet } from 'react-native';
import { colors } from '@/themes';

export const personalInfoSettingsStyles = StyleSheet.create({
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
    gap: 15,
    marginBottom: 40,
  },
});

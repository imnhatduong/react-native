import { StyleSheet } from 'react-native';
import { colors } from '@/themes';

export const notificationsSettingsStyles = StyleSheet.create({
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
    gap: 10,
    marginBottom: 35,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 15,
    backgroundColor: colors.background.reversal,
    borderRadius: 4,
    padding: 15,
    shadowColor: colors.shadow.secondary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 40,
    elevation: 8,
    paddingRight: 13,
    paddingLeft: 16,
  },
});

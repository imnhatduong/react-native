import { StyleSheet, ViewStyle } from 'react-native';

// Interfaces
import { BackButtonVariant } from '@/interfaces';

// Themes
import { colors } from '@/themes';

export const backButtonStyles: Record<BackButtonVariant, ViewStyle> =
  StyleSheet.create({
    primary: {
      backgroundColor: colors.light,
      shadowColor: colors.shadow.secondary,
      shadowOffset: {
        width: 0,
        height: 8,
      },
      shadowOpacity: 0.3,
      shadowRadius: 30,
      elevation: 12,
      padding: 10,
      borderRadius: 6,
    },
    default: {},
  });

export const backButtonBaseStyles: ViewStyle = {
  alignItems: 'center',
  justifyContent: 'center',
};

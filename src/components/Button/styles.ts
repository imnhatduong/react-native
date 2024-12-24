import { StyleSheet, TextStyle, ViewStyle } from 'react-native';

// Themes
import { colors, fontsFamily, fontSizes, lineHeights } from '@/themes';

// Interfaces
import { ButtonSize, ButtonVariant } from '@/interfaces';

export const buttonStyles: Record<
  ButtonVariant,
  Record<string, ViewStyle | TextStyle>
> = {
  primary: StyleSheet.create({
    button: {
      backgroundColor: colors.primary,
      shadowColor: colors.shadow.primary,
      shadowOffset: {
        width: 0,
        height: 8,
      },
      shadowOpacity: 0.3,
      shadowRadius: 30,
      elevation: 12,
    },
    title: {
      color: colors.light,
      fontFamily: fontsFamily.semiBold,
    },
  }),

  secondary: StyleSheet.create({
    button: {
      backgroundColor: colors.foreground,
    },
    title: {
      color: colors.primary,
      fontFamily: fontsFamily.semiBold,
    },
  }),

  outline: StyleSheet.create({
    button: {
      backgroundColor: 'transparent',
      borderColor: colors.primary,
      borderWidth: 1,
    },
    title: {
      color: colors.primary,
      fontFamily: fontsFamily.semiBold,
    },
  }),

  link: StyleSheet.create({
    title: {
      color: colors.primary,
      fontFamily: fontsFamily.semiBold,
    },
  }),

  default: StyleSheet.create({
    title: {
      color: colors.primary,
      fontFamily: fontsFamily.regular,
    },
  }),
};

export const disabledButtonStyle: ViewStyle = {
  backgroundColor: colors.disabled.primary,
};

export const buttonSizes: Record<ButtonSize, Record<string, TextStyle>> = {
  sm: StyleSheet.create({
    button: {
      padding: 8,
    },
    title: {
      fontSize: fontSizes.xxs,
      lineHeight: lineHeights.xxs,
    },
  }),

  lg: StyleSheet.create({
    button: {
      padding: 16,
    },
    title: {
      fontSize: fontSizes.lg,
      lineHeight: lineHeights.lg,
    },
  }),

  default: StyleSheet.create({
    button: {
      padding: 12,
    },
    title: {
      fontSize: fontSizes.md,
      lineHeight: lineHeights.md,
    },
  }),
};

export const buttonBaseStyles: ViewStyle = {
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 8,
};

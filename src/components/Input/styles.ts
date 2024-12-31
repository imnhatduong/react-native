import { StyleSheet, TextStyle, ViewStyle } from 'react-native';

// Themes
import { colors, fontsFamily, fontSizes } from '@/themes';

// Interfaces
import { InputVariant } from '@/interfaces';

export const inputStyles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
    gap: 4,
  },
  inputWrapper: {
    position: 'relative',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.stroke,
  },
  inputLabel: {
    fontFamily: fontsFamily.regular,
  },
  input: {
    fontFamily: fontsFamily.semiBold,
    fontSize: fontSizes.sm,
    color: colors.text.primary,
  },
  iconWrapper: {
    position: 'absolute',
    right: 20,
    bottom: '50%',
  },
  errorWrapper: {
    borderColor: colors.error,
    color: colors.error,
  },
  errorMessage: {
    position: 'absolute',
    bottom: -21,
    left: 0,
    color: colors.error,
  },
  disabledWrapper: {
    backgroundColor: colors.disabled.secondary,
    borderWidth: 0,
  },
  disabledInput: {
    color: colors.placeholder,
  },
});

export const inputVariants: Record<
  InputVariant,
  Record<string, ViewStyle | TextStyle>
> = {
  primary: StyleSheet.create({
    wrapper: {
      paddingBottom: 2,
      paddingRight: 60,
      backgroundColor: 'transparent',
      borderWidth: 0,
      borderBottomWidth: 2,
      borderRadius: 0,
      gap: 10,
    },
    icon: {
      position: 'absolute',
      right: 25,
      bottom: 6,
    },
    label: {
      color: colors.text.secondary,
    },
    input: {
      color: colors.text.primary,
      padding: 0,
    },
  }),
  blur: StyleSheet.create({
    wrapper: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      paddingRight: 60,
      backgroundColor: colors.light,
      gap: 8,
      borderWidth: 0,

      shadowColor: colors.shadow.secondary,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.2, // 20% opacity
      shadowRadius: 40,

      // Android shadow
      elevation: 8,
    },
    label: {
      color: colors.text.secondary,
      fontSize: fontSizes.xs,
      lineHeight: 16,
    },
    input: {
      color: colors.text.primary,
      fontFamily: fontsFamily.semiBold,
      padding: 0,
    },
  }),

  default: StyleSheet.create({
    wrapper: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      paddingRight: 60,
      backgroundColor: colors.light,
      gap: 8,
    },
    label: {
      color: colors.text.secondary,
      fontSize: fontSizes.xs,
      lineHeight: 16,
    },
    input: {
      color: colors.text.primary,
      fontFamily: fontsFamily.semiBold,
      padding: 0,
    },
  }),
};

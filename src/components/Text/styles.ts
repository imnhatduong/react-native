import { StyleSheet, TextStyle } from 'react-native';

// Interfaces
import { TextSize, TextVariant } from '@/interfaces';

// Themes
import { colors, fontSizes, fontsFamily, lineHeights } from '@/themes';

export const textVariant: Record<TextVariant, TextStyle> = StyleSheet.create({
  heading: {
    fontFamily: fontsFamily.tertiarySemiBold,
    color: colors.text.primary,
  },

  title: {
    fontFamily: fontsFamily.tertiaryBold,
    color: colors.text.primary,
  },

  paragraph: {
    fontFamily: fontsFamily.regular,
    color: colors.text.primary,
  },

  label: {
    fontFamily: fontsFamily.semiBold,
    color: colors.text.primary,
  },

  summary: {
    fontFamily: fontsFamily.bold,
    color: colors.text.primary,
  },

  default: {
    fontFamily: fontsFamily.light,
    color: colors.text.secondary,
  },
});

export const textSizes: Record<TextSize, TextStyle> = StyleSheet.create({
  base: {
    fontSize: fontSizes.base,
    lineHeight: lineHeights.base,
  },

  xxs: {
    fontSize: fontSizes.xxs,
    lineHeight: lineHeights.xs,
  },

  xs: {
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.xs,
  },

  sm: {
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
  },

  md: {
    fontSize: fontSizes.md,
    lineHeight: lineHeights.md,
  },

  lg: {
    fontSize: fontSizes.lg,
    lineHeight: lineHeights.lg,
  },

  xl: {
    fontSize: fontSizes.xl,
    lineHeight: lineHeights.xl,
  },

  xxl: {
    fontSize: fontSizes.xxl,
    lineHeight: lineHeights.xl,
  },

  '3xl': {
    fontSize: fontSizes['3xl'],
    lineHeight: lineHeights['3xl'],
  },

  '4xl': {
    fontSize: fontSizes['4xl'],
    lineHeight: lineHeights.xxl,
  },
});

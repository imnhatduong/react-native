import { StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { colors, fontSizes, fontsFamily, lineHeights } from '@/themes';

// Define variant styles separately
export const notificationItemStyles: Record<
  'default' | 'primary' | 'secondary',
  Record<string, ViewStyle | TextStyle>
> = {
  default: StyleSheet.create({
    container: {
      paddingTop: 15,
      paddingBottom: 10,
    },
  }),
  primary: StyleSheet.create({
    container: {
      paddingVertical: 10,
    },
  }),
  secondary: StyleSheet.create({
    container: {
      backgroundColor: colors.background.tertiary,
      paddingTop: 10,
      paddingBottom: 16,
    },
    title: {
      fontSize: fontSizes.base,
      lineHeight: lineHeights.base,
    },
    tagText: {
      color: colors.error,
    },
  }),
};

export const notificationItemBaseStyles = StyleSheet.create({
  container: {
    position: 'relative',
    flex: 1,
    paddingHorizontal: 20,
    flexDirection: 'row',
    backgroundColor: colors.background.reversal,
    gap: 10,
  },
  unReadContainer: {
    backgroundColor: colors.background.tertiary,
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 6,
  },
  content: {
    flex: 1,
  },
  message: {
    color: colors.text.secondary,
  },
  tag: {
    position: 'absolute',
    bottom: 5,
    right: 20,
  },
  tagText: {
    fontFamily: fontsFamily.extraBold,
    color: colors.success,
  },
  indicator: {
    position: 'absolute',
    bottom: 0,
    left: 20,
    right: 20,
    height: 1,
    backgroundColor: colors.stroke,
  },
});

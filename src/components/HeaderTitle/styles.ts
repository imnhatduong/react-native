import { StyleSheet, TextStyle } from 'react-native';

// Interfaces
import { HeaderTitleVariant } from '@/interfaces';

// Themes
import { colors, fontsFamily } from '@/themes';

export const headerTitleStyles: Record<
  HeaderTitleVariant,
  Record<string, TextStyle>
> = {
  multiLine: StyleSheet.create({
    title: {
      color: colors.text.foreGround,
      fontFamily: fontsFamily.tertiaryRegular,
    },
    subTitle: {
      fontFamily: fontsFamily.tertiaryBold,
    },
  }),
  default: StyleSheet.create({
    title: {
      color: colors.text.primary,
      fontFamily: fontsFamily.secondaryBold,
    },
    subTitle: {
      fontFamily: fontsFamily.secondaryBold,
    },
  }),
};

export const headerTitleBaseStyles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  subTitle: {
    color: colors.text.primary,
    textTransform: 'uppercase',
  },
});

import { StyleSheet } from 'react-native';

// themes
import { colors, fontsFamily, lineHeights } from '@/themes';

export const accessLayoutStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 15,
    backgroundColor: colors.light,
  },
  header: {
    width: '100%',
    gap: 30,
    paddingHorizontal: 15,
    marginBottom: 25,
  },
  logo: {
    gap: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicator: {
    flex: 1,
    height: 1,
    borderRadius: 2,
    backgroundColor: '#BDBDBD',
  },
  title: {
    width: '100%',
    alignItems: 'flex-start',
  },
  mainTitle: {
    color: colors.text.foreGround,
    fontFamily: fontsFamily.secondaryRegular,
    lineHeight: lineHeights['4xl'],
  },
  subTitle: {
    color: colors.text.primary,
    fontFamily: fontsFamily.secondaryBold,
    lineHeight: lineHeights['4xl'],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

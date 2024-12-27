import { colors, fontsFamily, lineHeights } from '@/themes';
import { StyleSheet } from 'react-native';

export const boardingStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  image: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'flex-start',
    padding: 30,
    marginBottom: 154,
  },
  heading: {
    letterSpacing: 0.5,
    color: colors.text.helper,
    marginBottom: 15,
    textTransform: 'uppercase',
  },
  title: {
    textTransform: 'uppercase',
  },
  paragraph: {
    lineHeight: lineHeights.xxl,
    color: colors.text.secondary,
    paddingHorizontal: 14,
    marginTop: 30,
  },
  button: {
    paddingVertical: 15,
    borderRadius: 4,
    width: 159,
  },
  buttonText: {
    fontFamily: fontsFamily.tertiarySemiBold,
    lineHeight: 24,
  },
});

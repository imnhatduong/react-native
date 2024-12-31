import { StyleSheet } from 'react-native';

// Themes
import { colors, fontSizes, fontsFamily, lineHeights } from '@/themes';

export const signUpFormStyles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 15,
    paddingVertical: 35,
    backgroundColor: colors.light,
    shadowColor: colors.shadow.secondary,
    shadowOffset: {
      width: 0,
      height: 7,
    },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 12,
  },
  form: {
    gap: 30,
    marginBottom: 50,
  },
  linkButton: {
    padding: 0,
  },
  linkButtonText: {
    padding: 0,
    fontFamily: fontsFamily.bold,
    fontSize: fontSizes.base,
    lineHeight: lineHeights.base,
  },
  submitButton: {
    marginBottom: 30,
    textTransform: 'uppercase',
  },
  linkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
  },
  linkLabel: {
    color: colors.text.secondary,
  },
});

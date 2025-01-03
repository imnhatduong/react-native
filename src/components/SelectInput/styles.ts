import { StyleSheet } from 'react-native';
import { colors, fontsFamily, fontSizes } from '@/themes';

export const selectInputStyles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
    gap: 4,
    zIndex: 1,
  },
  label: {
    fontFamily: fontsFamily.regular,
    color: colors.text.secondary,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  input: {
    height: 'auto',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.light,
    color: colors.text.primary,
    fontFamily: fontsFamily.semiBold,
    fontSize: fontSizes.sm,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: 4,
  },
  loadingText: {
    padding: 8,
    color: colors.text.secondary,
  },
  resultsList: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    maxHeight: 200,
    backgroundColor: colors.light,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: 4,
    marginTop: 4,
    zIndex: 2,
  },
  resultItem: {
    padding: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.stroke,
  },
});

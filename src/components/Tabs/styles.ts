import { StyleSheet } from 'react-native';

import { colors, fontSizes, fontsFamily, lineHeights } from '@/themes';

export const tabsStyles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'transparent',
    shadowColor: 'transparent',
    paddingVertical: 10,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
  },
  label: {
    marginBottom: 14,
    fontFamily: fontsFamily.bold,
    fontSize: fontSizes.md,
    lineHeight: lineHeights.md,
  },
  activeIndicator: {
    position: 'absolute',
    bottom: 0,
    height: 4,
    width: 40,
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
});

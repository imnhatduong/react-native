import { StyleSheet } from 'react-native';
import { colors, fontsFamily } from '@/themes';

export const productCardStyles = StyleSheet.create({
  card: {
    gap: 10,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    backgroundColor: colors.light,
  },
  shoppingBagContainer: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: colors.background.blurry,
    padding: 5,
    borderRadius: 6,
  },
  contentContainer: {
    gap: 5,
  },
  title: {
    color: colors.text.helper,
  },
  price: {
    fontFamily: fontsFamily.bold,
  },
  storiesContainer: {
    width: 180,
    height: 255,
    paddingHorizontal: 10,
    marginBottom: 15,
  },
});

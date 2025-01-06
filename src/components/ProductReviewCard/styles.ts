import { StyleSheet } from 'react-native';
import { colors } from '@/themes';

export const productReviewCardStyles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: 15,
    flexDirection: 'row',
    backgroundColor: colors.background.reversal,
    borderBottomWidth: 1,
    borderBottomColor: colors.stroke,
    gap: 20,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 10,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ratingText: {
    lineHeight: 33,
  },
});

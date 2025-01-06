import { StyleSheet } from 'react-native';
import { colors } from '@/themes';

export const reviewProductItemStyles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
    backgroundColor: colors.background.reversal,
    borderRadius: 8,
    shadowColor: colors.shadow.secondary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 40,
    elevation: 8,
    marginTop: 20,
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 10,
  },
  content: {
    paddingHorizontal: 15,
    paddingVertical: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  date: {
    color: colors.text.secondary,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 15,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 50,
    position: 'absolute',
    top: -20,
    left: '50%',
    transform: [{ translateX: -20 }],
  },
});

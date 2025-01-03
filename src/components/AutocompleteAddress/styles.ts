import { StyleSheet } from 'react-native';
import { colors } from '@/themes';

export const autocompleteStyles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
    gap: 4,
    zIndex: 1,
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
    zIndex: 100,
  },
  resultItem: {
    padding: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.stroke,
  },
});

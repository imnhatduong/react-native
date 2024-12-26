import { StyleSheet, View } from 'react-native';

// Components
import { Text } from '@/components';

// Constants
import { SCREENS } from '@/constants';

// Interfaces
import { BottomTabScreenNavigationProps } from '@/interfaces';

type FavoriteScreenProps = BottomTabScreenNavigationProps<
  typeof SCREENS.FAVORITE
>;

export const FavoriteScreen = (
  {
    // navigation
  }: FavoriteScreenProps,
) => {
  return (
    <View style={styles.container}>
      <Text>Favorite Screen</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5fcff',
  },
});

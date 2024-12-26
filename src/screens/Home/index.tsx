import { StyleSheet, View } from 'react-native';

// Components
import { Text } from '@/components';

// Constants
import { SCREENS } from '@/constants';

// Interfaces
import { BottomTabScreenNavigationProps } from '@/interfaces';

type HomeScreenProps = BottomTabScreenNavigationProps<typeof SCREENS.HOME>;

export const HomeScreen = (
  {
    // navigation
  }: HomeScreenProps,
) => {
  return (
    <View style={styles.container}>
      <Text>Home Screen</Text>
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

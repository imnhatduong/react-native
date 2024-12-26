import { StyleSheet, View } from 'react-native';

// Components
import { Text } from '@/components';

// Constants
import { SCREENS } from '@/constants';

// Interfaces
import { BottomTabScreenNavigationProps } from '@/interfaces';

type ProfileScreenProps = BottomTabScreenNavigationProps<
  typeof SCREENS.PROFILE
>;

export const ProfileScreen = (
  {
    // navigation
  }: ProfileScreenProps,
) => {
  return (
    <View style={styles.container}>
      <Text>Profile Screen</Text>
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

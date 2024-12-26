import { StyleSheet, View } from 'react-native';

// Components
import { Text } from '@/components';

// Constants
import { SCREENS } from '@/constants';

// Interfaces
import { BottomTabScreenNavigationProps } from '@/interfaces';

type NotificationScreenProps = BottomTabScreenNavigationProps<
  typeof SCREENS.NOTIFICATION
>;

export const NotificationScreen = (
  {
    // navigation
  }: NotificationScreenProps,
) => {
  return (
    <View style={styles.container}>
      <Text>Notification Screen</Text>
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

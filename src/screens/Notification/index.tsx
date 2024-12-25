import { StyleSheet, View } from 'react-native';

// Components
import { Button } from '@/components';

// Constants
import { SCREENS } from '@/constants';

// Interfaces
import { BottomTabScreenNavigationProps } from '@/interfaces';

type NotificationScreenProps = BottomTabScreenNavigationProps<
  typeof SCREENS.NOTIFICATION
>;

export const NotificationScreen = ({ navigation }: NotificationScreenProps) => {
  return (
    <View style={styles.container}>
      <Button onPress={navigation.goBack}>Back to Login</Button>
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

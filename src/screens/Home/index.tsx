import { StyleSheet, View } from 'react-native';

// Constants
import { ORDER_STATUS_TABS, SCREENS, ORDER_STATUS } from '@/constants';

// Interfaces
import { BottomTabScreenNavigationProps } from '@/interfaces';
import { Tabs } from '@/components/Tabs';
import { ProductsListScreen } from '..';

type HomeScreenProps = BottomTabScreenNavigationProps<typeof SCREENS.HOME>;

export const HomeScreen = (
  {
    // navigation
  }: HomeScreenProps,
) => {
  const ORDER_STATUS_SCENES = {
    [ORDER_STATUS.DELIVERED]: ProductsListScreen,
    [ORDER_STATUS.PROCESSING]: ProductsListScreen,
    [ORDER_STATUS.CANCELED]: ProductsListScreen,
  };

  return (
    <View style={styles.container}>
      <Tabs tabs={ORDER_STATUS_TABS} scenes={ORDER_STATUS_SCENES} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    top: 80,
    height: '100%',
  },
});

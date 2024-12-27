import { StyleSheet, View } from 'react-native';

// Components
import { Text } from '@/components';

// Constants
import { SCREENS } from '@/constants';

// Interfaces
import { AppStackScreenProps } from '@/interfaces';

type ProductsListScreenProps = AppStackScreenProps<
  typeof SCREENS.PRODUCTS_LIST
>;

export const ProductsListScreen = (
  {
    // navigation
  }: ProductsListScreenProps,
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

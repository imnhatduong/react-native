import {
  Dimensions,
  // FlatList,
  StyleSheet,
  View,
} from 'react-native';

// Constants
import { SCREENS } from '@/constants';

// Interfaces
import {
  BottomTabScreenNavigationProps,
  // Product
} from '@/interfaces';
import { ShippingAddressForm } from '@/components';
// import { ProductCard, ShippingAddressItem } from '@/components';
// import { PRODUCTS_MOCK } from '@/mocks';

type HomeScreenProps = BottomTabScreenNavigationProps<typeof SCREENS.HOME>;

const numColumns = 2;
const size = Dimensions.get('window').width / numColumns;

export const HomeScreen = (
  {
    // navigation
  }: HomeScreenProps,
) => {
  // const renderItem = ({ item }: { item: Product }) => (
  //   <View style={styles.itemContainer}>
  //     <ProductCard
  //       title={item.title}
  //       price={item.price}
  //       image={item.image}
  //       onPress={() => null}
  //     />
  //   </View>
  // );
  return (
    <View style={styles.container}>
      <ShippingAddressForm />
      {/* <ShippingAddressItem
        name="Bruno Fernandes"
        address="25 rue Robert Latouche, Nice, 06200, Côte D’azur, France"
        onEdit={() => null}
      />
      <FlatList
        data={PRODUCTS_MOCK}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        numColumns={numColumns}
        showsVerticalScrollIndicator={false}
      /> */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    top: 80,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 80,
  },
  itemContainer: {
    width: size - 10,
    height: 255,
    paddingHorizontal: 10,
    marginBottom: 15,
  },
});

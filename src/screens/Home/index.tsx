import { Dimensions, FlatList, StyleSheet, View } from 'react-native';

// Constants
import { SCREENS } from '@/constants';

// Interfaces
import {
  BottomTabScreenNavigationProps,
  Notification,
  OrderStatus,
  // Product
} from '@/interfaces';
import { PRODUCTS_MOCK } from '@/mocks';
import { OrderCard, HelpCenterSetting, ProductInfoItem } from '@/components';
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

  // const renderItem = ({ item }: { item: Notification }) => (
  //   <NotificationItem
  //     title={item.title}
  //     message={item.message}
  //     image={item.image}
  //     isRead={item.isRead}
  //     variant="secondary"
  //     onPress={() => null}
  //   />
  // );
  return (
    <View style={styles.container}>
      <ProductInfoItem
        title="Nike Air Max 270 React"
        image={PRODUCTS_MOCK[0].image}
        price={PRODUCTS_MOCK[0].price}
        onAddToCart={() => null}
        onQuantityChange={() => null}
      />
      {/* <PaymentCardBar cardNumber="1234 1234 1234 1234" onEdit={() => null} /> */}
      {/* <PaymentForm /> */}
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
      {/* <FlatList
        data={NOTIFICATIONS_MOCK}
        renderItem={renderItem}
        keyExtractor={item => item.id}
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

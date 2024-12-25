import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Constants
import { SCREENS } from '@/constants';

// Interfaces
import { AppStackParamList } from '@/interfaces';

// Navigation
// import { AuthStackNavigation } from './AuthStackNaviagtion';
import { BottomTabNavigation } from './BottomTabNavigation';
import {
  //  BoardingScreen, HomeScreen,
  ProductsListScreen,
} from '@/screens';

const AppStack = createNativeStackNavigator<AppStackParamList>();

export const AppStackNavigation = () => {
  return (
    <AppStack.Navigator screenOptions={{ headerShown: false }}>
      {/* <AppStack.Screen name={SCREENS.BOARDING} component={BoardingScreen} /> */}

      <AppStack.Screen
        name={SCREENS.BOTTOM_TAB}
        component={BottomTabNavigation}
      />

      <AppStack.Screen
        name={SCREENS.PRODUCTS_LIST}
        component={ProductsListScreen}
      />

      {/* <AppStack.Screen
        name={SCREENS.AUTH_STACK}
        component={AuthStackNavigation}
      /> */}
    </AppStack.Navigator>
  );
};

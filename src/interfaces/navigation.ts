import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';

// constants
import { SCREENS } from '@/constants';

export type BottomTabParamList = {
  [SCREENS.HOME]: undefined;
  [SCREENS.FAVORITE]: undefined;
  [SCREENS.NOTIFICATION]: undefined;
  [SCREENS.PROFILE]: undefined;
};

export type AppStackParamList = {
  [SCREENS.BOTTOM_TAB]: NavigatorScreenParams<BottomTabParamList>;
  [SCREENS.AUTH_STACK]: NavigatorScreenParams<AuthStackParamList>;
  [SCREENS.BOARDING]: undefined;
  [SCREENS.CHECKOUT]: undefined;
  [SCREENS.ORDER_SUCCEED]: { numberId: string };
  [SCREENS.PRODUCTS_LIST]: undefined;
  [SCREENS.PRODUCT]: { id: string };
  [SCREENS.ORDER_HISTORY]: undefined;
  [SCREENS.ORDER_DETAIL]: { id: string };
  [SCREENS.FAVORITE]: undefined;
};

export type AuthStackParamList = {
  [SCREENS.LOGIN]: undefined;
  [SCREENS.SIGNUP]: undefined;
};

// BottomTab
export type BottomTabScreenNavigationProps<
  Screen extends keyof BottomTabParamList,
> = CompositeScreenProps<
  BottomTabScreenProps<BottomTabParamList, Screen>,
  NativeStackScreenProps<AppStackParamList>
>;

// AuthStack
export type AuthStackScreenProps<Screen extends keyof AuthStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<AuthStackParamList, Screen>,
    NativeStackScreenProps<AppStackParamList>
  >;

// AppStack
export type AppStackScreenProps<Screen extends keyof AppStackParamList> =
  NativeStackScreenProps<AppStackParamList, Screen>;

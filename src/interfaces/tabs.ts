import { NavigationState } from 'react-native-tab-view';

export type TabRoute = {
  key: string;
  title: string;
};

export type TabSceneProps<T> = T & {
  route: TabRoute;
  jumpTo: (key: string) => void;
};

export type TabScene<T> = {
  [key: string]: React.ComponentType<TabSceneProps<T>>;
};

export type TabNavigationState = NavigationState<TabRoute>;

import { useCallback } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// Screens
import {
  HomeScreen,
  FavoriteScreen,
  ProfileScreen,
  NotificationScreen,
} from '@/screens';

// Interfaces
import { BottomTabParamList } from '@/interfaces';

// Icons
import { HomeIcon, BellIcon, PersonIcon, MarkerIcon } from '@/assets/icons';

// Constants
import { SCREENS } from '@/constants';
import { HomeHeader } from '@/components/HomeHeader';

const Tab = createBottomTabNavigator<BottomTabParamList>();

export const BottomTabNavigation = () => {
  const getTabBarIcon = useCallback(
    (
      IconComponent: React.ComponentType<{ variant: 'outline' | 'solid' }>,
      focused: boolean,
    ) => <IconComponent variant={focused ? 'outline' : 'solid'} />,
    [],
  );

  const tabScreens: {
    name: keyof BottomTabParamList;
    component: React.ComponentType<any>;
    icon: React.ComponentType<{ variant: 'outline' | 'solid' }>;
    badge?: () => number | undefined;
  }[] = [
    {
      name: SCREENS.HOME,
      component: HomeScreen,
      icon: HomeIcon,
    },
    {
      name: SCREENS.FAVORITE,
      component: FavoriteScreen,
      icon: MarkerIcon,
    },
    {
      name: SCREENS.NOTIFICATION,
      component: NotificationScreen,
      icon: BellIcon,
      badge: () => 1,
    },
    {
      name: SCREENS.PROFILE,
      component: ProfileScreen,
      icon: PersonIcon,
    },
  ];

  const renderHeader = useCallback(() => <HomeHeader />, []);

  return (
    <Tab.Navigator
      screenOptions={{
        headerTransparent: true,
        tabBarShowLabel: false,
        header: renderHeader,
      }}
      initialRouteName={SCREENS.HOME}>
      {tabScreens.map(({ name, component, icon, badge }) => (
        <Tab.Screen
          key={name}
          name={name}
          component={component}
          options={{
            tabBarIcon: ({ focused }: { focused: boolean }) =>
              getTabBarIcon(icon, focused),
            ...(badge && { tabBarBadge: badge() }),
          }}
        />
      ))}
    </Tab.Navigator>
  );
};

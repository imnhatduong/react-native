import { useState } from 'react';
import { TouchableWithoutFeedback, View, Animated } from 'react-native';
import { TabView, SceneMap, SceneRendererProps } from 'react-native-tab-view';

// Interfaces
import { TabRoute, TabScene, TabNavigationState } from '@/interfaces';

// Themes
import { colors, fontsFamily } from '@/themes';

// Styles
import { tabsStyles } from './styles';

interface TabsProps<T> {
  defaultIndex?: number;
  tabs: TabRoute[];
  scenes: TabScene<T>;
}

export const Tabs = <T,>({ tabs, scenes, defaultIndex = 0 }: TabsProps<T>) => {
  const [index, onIndexChange] = useState(defaultIndex);
  const [routes] = useState(tabs);

  const renderTabBar = (
    props: SceneRendererProps & { navigationState: TabNavigationState },
  ) => {
    const inputRange = props.navigationState.routes.map((_, i) => i);

    return (
      <View style={tabsStyles.tabContainer}>
        {props.navigationState.routes.map((route, i) => {
          const opacity = props.position.interpolate({
            inputRange,
            outputRange: inputRange.map(inputIndex =>
              inputIndex === i ? 1 : 0.5,
            ),
          });

          return (
            <TouchableWithoutFeedback
              key={route.key}
              onPress={() => props.jumpTo(route.key)}>
              <Animated.View style={tabsStyles.tab}>
                <Animated.Text
                  style={[
                    tabsStyles.label,
                    {
                      opacity,
                      color: i === index ? colors.primary : colors.gray,
                      fontFamily:
                        i === index ? fontsFamily.bold : fontsFamily.regular,
                    },
                  ]}>
                  {route.title}
                </Animated.Text>
                {i === index && <View style={tabsStyles.activeIndicator} />}
              </Animated.View>
            </TouchableWithoutFeedback>
          );
        })}
      </View>
    );
  };

  return (
    <TabView
      navigationState={{
        index,
        routes,
      }}
      renderScene={SceneMap(scenes)}
      renderTabBar={renderTabBar}
      onIndexChange={onIndexChange}
    />
  );
};

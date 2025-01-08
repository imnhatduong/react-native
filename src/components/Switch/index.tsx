import { memo, useRef, useState } from 'react';
import {
  View,
  TouchableWithoutFeedback,
  Animated,
  Platform,
  UIManager,
} from 'react-native';

// Styles
import { switchStyles } from './styles';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface SwitchProps {
  value?: boolean;
  onValueChange?: (value: boolean) => void;
  disabled?: boolean;
}

export const Switch = memo(
  ({ value = false, onValueChange, disabled = false }: SwitchProps) => {
    const [isEnabled, setIsEnabled] = useState(value);
    const translateX = useRef(new Animated.Value(value ? 16 : 0)).current;

    const handlePress = () => {
      if (!disabled) {
        const newValue = !isEnabled;
        setIsEnabled(newValue);
        onValueChange?.(newValue);

        Animated.spring(translateX, {
          toValue: newValue ? 16 : 0,
          useNativeDriver: true,
          friction: 8,
          tension: 50,
        }).start();
      }
    };

    return (
      <TouchableWithoutFeedback testID="switch" onPress={handlePress}>
        <View
          style={[
            switchStyles.track,
            isEnabled ? switchStyles.trackActive : switchStyles.trackInactive,
            disabled && switchStyles.trackDisabled,
          ]}>
          <Animated.View
            style={[switchStyles.thumb, { transform: [{ translateX }] }]}
          />
        </View>
      </TouchableWithoutFeedback>
    );
  },
);

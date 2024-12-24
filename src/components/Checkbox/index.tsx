import { memo, useState } from 'react';
import { TouchableOpacity, View, Animated } from 'react-native';

// Themes
import { colors } from '@/themes';

// Icons
import { CheckMarkIcon } from '@/assets/icons';

// Styles
import { checkboxStyles } from './styles';

interface CheckboxProps {
  value?: boolean;
  onValueChange?: (value: boolean) => void;
  disabled?: boolean;
}

export const Checkbox = memo(
  ({ value = false, onValueChange, disabled = false }: CheckboxProps) => {
    const [isChecked, setIsChecked] = useState(value);
    const scaleValue = new Animated.Value(value ? 1 : 0);

    const handlePress = () => {
      if (!disabled) {
        const newValue = !isChecked;
        setIsChecked(newValue);
        onValueChange?.(newValue);

        Animated.spring(scaleValue, {
          toValue: newValue ? 1 : 0,
          useNativeDriver: true,
          friction: 8,
          tension: 50,
        }).start();
      }
    };

    return (
      <TouchableOpacity
        testID="checkbox"
        activeOpacity={0.8}
        onPress={handlePress}
        disabled={disabled}
        style={[checkboxStyles.container, disabled && checkboxStyles.disabled]}>
        <View
          style={[
            checkboxStyles.checkbox,
            isChecked && checkboxStyles.checked,
          ]}>
          <Animated.View
            style={{
              transform: [{ scale: scaleValue }],
            }}>
            <CheckMarkIcon color={colors.light} />
          </Animated.View>
        </View>
      </TouchableOpacity>
    );
  },
);

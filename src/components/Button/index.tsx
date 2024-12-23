import {
  TouchableOpacity,
  Text,
  StyleProp,
  TextStyle,
  TouchableOpacityProps,
} from 'react-native';
import { PropsWithChildren } from 'react';

// Interfaces
import { ButtonSize, ButtonVariant } from '@/interfaces';

// Styles
import {
  buttonBaseStyles,
  buttonSizes,
  buttonStyles,
  disabledButtonStyle,
} from './styles';

type ButtonProps = PropsWithChildren<TouchableOpacityProps> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  textStyle?: StyleProp<TextStyle>;
};

export const Button = ({
  children,
  disabled = false,
  variant = 'primary',
  size = 'default',
  style,
  textStyle,
  onPress,
  ...rest
}: ButtonProps) => {
  return (
    <TouchableOpacity
      style={[
        buttonBaseStyles,
        buttonStyles[variant].button,
        buttonSizes[size].button,
        style,
        disabled && disabledButtonStyle,
      ]}
      onPress={onPress}
      disabled={disabled}
      {...rest}>
      <Text
        style={[
          buttonStyles[variant].title,
          buttonSizes[size].title,
          textStyle,
        ]}>
        {children}
      </Text>
    </TouchableOpacity>
  );
};

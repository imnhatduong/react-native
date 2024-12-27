import { memo, PropsWithChildren } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleProp,
  TextStyle,
  TouchableOpacityProps,
} from 'react-native';

// Interfaces
import { ButtonSize, ButtonVariant } from '@/interfaces';

// Styles
import {
  buttonBaseStyles,
  buttonSizes,
  buttonStyles,
  disabledButtonStyle,
} from './styles';

interface ButtonProps extends PropsWithChildren<TouchableOpacityProps> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  textStyle?: StyleProp<TextStyle>;
}

export const Button = memo(
  ({
    children,
    disabled = false,
    variant = 'primary',
    size = 'default',
    style,
    textStyle,
    onPress,
    ...rest
  }: ButtonProps) => {
    const buttonStyle = [
      buttonBaseStyles,
      buttonStyles[variant].button,
      buttonSizes[size].button,
      style,
      disabled && disabledButtonStyle,
    ];

    const labelStyle = [
      buttonStyles[variant].title,
      buttonSizes[size].title,
      textStyle,
    ];

    return (
      <TouchableOpacity
        style={buttonStyle}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.7}
        {...rest}>
        <Text style={labelStyle}>{children}</Text>
      </TouchableOpacity>
    );
  },
);

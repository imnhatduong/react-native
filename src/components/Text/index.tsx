import { memo, PropsWithChildren } from 'react';
import {
  Text as RNText,
  TextProps as RNTextProps,
  ColorValue,
} from 'react-native';

// Interfaces
import { TextSize, TextVariant } from '@/interfaces';

// Styles
import { textSizes, textVariant } from './styles';

interface TextProps extends PropsWithChildren<RNTextProps> {
  variant?: TextVariant;
  size?: TextSize;
  color?: ColorValue;
}

export const Text = memo(
  ({
    children,
    style,
    variant = 'default',
    size = 'base',
    color,
    ...rest
  }: TextProps) => {
    const textStyle = [
      textVariant[variant],
      textSizes[size],
      style,
      { ...(color && { color }) },
    ];

    return (
      <RNText style={textStyle} {...rest}>
        {children}
      </RNText>
    );
  },
);

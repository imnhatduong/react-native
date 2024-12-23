import {
  Text as RNText,
  TextProps as RNTextProps,
  ColorValue,
} from 'react-native';
import { PropsWithChildren } from 'react';

// Interfaces
import { TextSize, TextVariant } from '@/interfaces';

// Styles
import { textSizes, textVariant } from './styles';

type TextProps = PropsWithChildren<RNTextProps> & {
  variant?: TextVariant;
  size?: TextSize;
  color?: ColorValue;
};

export const Text = ({
  children,
  style,
  variant = 'default',
  size = 'base',
  color,
  ...rest
}: TextProps) => {
  return (
    <RNText
      style={[
        textVariant[variant],
        textSizes[size],
        style,
        { ...(color && { color }) },
      ]}
      {...rest}>
      {children}
    </RNText>
  );
};

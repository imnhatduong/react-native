import { memo } from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';

// Icons
import { ArrowLeftIcon } from '@/assets/icons';

// Interfaces
import { BackButtonVariant } from '@/interfaces';

// Styles
import { backButtonStyles, backButtonBaseStyles } from './styles';

interface ButtonProps extends TouchableOpacityProps {
  variant?: BackButtonVariant;
}

export const BackButton = memo(
  ({ variant = 'default', disabled, onPress, style, ...rest }: ButtonProps) => {
    const buttonStyle = [
      backButtonBaseStyles,
      backButtonStyles[variant],
      style,
    ];

    return (
      <TouchableOpacity
        testID="back-button"
        style={buttonStyle}
        onPress={onPress}
        disabled={disabled}
        {...rest}>
        <ArrowLeftIcon width={20} height={20} />
      </TouchableOpacity>
    );
  },
);

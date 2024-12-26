import { memo, ReactNode } from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';

// Icons
import { ArrowLeftIcon } from '@/assets/icons';

// Interfaces
import { HeaderButtonVariant } from '@/interfaces';

// Styles
import { headerButtonStyles, headerButtonBaseStyles } from './styles';

interface HeaderButtonProps extends TouchableOpacityProps {
  variant?: HeaderButtonVariant;
  icon?: ReactNode;
}

export const HeaderButton = memo(
  ({
    variant = 'default',
    disabled,
    onPress,
    icon = <ArrowLeftIcon width={20} height={20} />,
    style,
    ...rest
  }: HeaderButtonProps) => {
    const buttonStyle = [
      headerButtonBaseStyles,
      headerButtonStyles[variant],
      style,
    ];

    return (
      <TouchableOpacity
        testID="back-button"
        style={buttonStyle}
        onPress={onPress}
        disabled={disabled}
        {...rest}>
        {icon}
      </TouchableOpacity>
    );
  },
);

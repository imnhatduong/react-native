import { forwardRef, memo } from 'react';
import { View, TextInput, TextInputProps } from 'react-native';

// Components
import { Text } from '../Text';

// Interfaces
import { InputVariant } from '@/interfaces';

// Styles
import { inputStyles, inputVariants } from './styles';

export interface InputProps extends TextInputProps {
  label: string;
  variant?: InputVariant;
  icon?: React.ReactNode;
  errorMessage?: string;
  disabled?: boolean;
}

export const Input = memo(
  forwardRef<TextInput, InputProps>(
    (
      {
        label,
        variant = 'default',
        disabled = false,
        icon,
        value,
        errorMessage,
        style,
        onChangeText,
        ...rest
      },
      ref,
    ) => {
      const getWrapperStyles = [
        inputStyles.inputWrapper,
        inputVariants[variant].wrapper,
        errorMessage ? inputStyles.errorWrapper : {},
        disabled ? inputStyles.disabledWrapper : {},
      ];

      const getInputStyles = [
        inputStyles.input,
        inputVariants[variant].input,
        disabled ? inputStyles.disabledWrapper : {},
        style,
      ];

      return (
        <View style={inputStyles.container}>
          <View style={getWrapperStyles}>
            <Text
              size="base"
              style={[
                inputStyles.inputLabel,
                inputVariants[variant].label,
                errorMessage ? inputStyles.errorWrapper : {},
              ]}>
              {label}
            </Text>

            <TextInput
              testID="input"
              ref={ref}
              editable={!disabled}
              style={getInputStyles}
              value={value}
              onChangeText={onChangeText}
              {...rest}
            />

            {icon && (
              <View
                testID="input-icon"
                style={[inputStyles.iconWrapper, inputVariants[variant].icon]}>
                {icon}
              </View>
            )}
          </View>

          {!disabled && errorMessage && (
            <Text size="xs" style={inputStyles.errorMessage}>
              {errorMessage}
            </Text>
          )}
        </View>
      );
    },
  ),
);

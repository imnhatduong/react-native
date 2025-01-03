import { forwardRef, memo, useState } from 'react';
import {
  View,
  TextInput,
  TextInputProps,
  TouchableOpacity,
} from 'react-native';

// Components
import { Text } from '../Text';

// Icons
import { EyeIcon } from '@/assets/icons';

// Interfaces
import { InputVariant } from '@/interfaces';

// Styles
import { inputStyles, inputVariants } from './styles';

export interface InputProps extends TextInputProps {
  variant?: InputVariant;
  icon?: React.ReactNode;
  errorMessage?: string;
  disabled?: boolean;
  label: string;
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
        secureTextEntry,
        onChangeText,
        ...rest
      },
      ref,
    ) => {
      const [isPasswordVisible, setIsPasswordVisible] = useState(false);

      const togglePasswordVisibility = () => {
        setIsPasswordVisible(prev => !prev);
      };

      const renderIcon = () => {
        if (secureTextEntry) {
          return (
            <TouchableOpacity
              testID="input-icon"
              activeOpacity={0.7}
              onPress={togglePasswordVisibility}>
              <EyeIcon />
            </TouchableOpacity>
          );
        }
        return icon;
      };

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
              secureTextEntry={secureTextEntry && !isPasswordVisible}
            />

            {(icon || secureTextEntry) && (
              <View
                testID="input-icon-wrapper"
                style={[inputStyles.iconWrapper, inputVariants[variant].icon]}>
                {renderIcon()}
              </View>
            )}
          </View>

          {!disabled && errorMessage && (
            <Text
              testID="input-error-message"
              size="xs"
              style={inputStyles.errorMessage}>
              {errorMessage}
            </Text>
          )}
        </View>
      );
    },
  ),
);

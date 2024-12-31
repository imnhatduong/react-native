import { ComponentProps, memo, useCallback } from 'react';
import {
  useController,
  Control,
  FieldValues,
  Path,
  RegisterOptions,
  UseFormClearErrors,
} from 'react-hook-form';
import { Input } from '../Input';

interface InputControllerProps<T extends FieldValues, K extends Path<T>>
  extends ComponentProps<typeof Input> {
  name: K;
  control: Control<T>;
  rules?: RegisterOptions<T, K>;
  clearErrors: UseFormClearErrors<T>;
}

export const InputController = memo(
  <T extends FieldValues, K extends Path<T>>({
    name,
    control,
    rules,
    clearErrors,
    ...rest
  }: InputControllerProps<T, K>) => {
    const {
      field: { onChange, onBlur, value },
      fieldState: { error },
    } = useController({
      name,
      control,
      rules,
    });

    const handleInputChange = useCallback(
      (text: string) => {
        onChange(text);
        clearErrors(name);
      },
      [clearErrors, name, onChange],
    );

    return (
      <Input
        onBlur={onBlur}
        onChangeText={handleInputChange}
        value={value}
        errorMessage={error?.message}
        {...rest}
      />
    );
  },
);

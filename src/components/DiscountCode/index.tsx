import { memo } from 'react';
import { TextInput, TouchableOpacity, View } from 'react-native';
import { useForm, Controller } from 'react-hook-form';

// Icons
import { ArrowRightIcon, TrashIcon } from '@/assets/icons';

// Styles
import { colors } from '@/themes';
import { discountCodeStyles } from './styles';

interface DiscountCodeProps {
  onSubmit: (code: string) => void;
}

interface FormValues {
  discountCode: string;
}

export const DiscountCode = memo(({ onSubmit }: DiscountCodeProps) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitted },
  } = useForm<FormValues>({
    defaultValues: {
      discountCode: '',
    },
  });

  const onSubmitForm = (data: FormValues) => {
    if (data.discountCode.trim()) {
      onSubmit(data.discountCode);
    }
  };

  const handleClear = () => {
    reset();
  };

  return (
    <View style={discountCodeStyles.container}>
      <Controller
        control={control}
        name="discountCode"
        rules={{ required: true }}
        render={({ field: { onChange, value } }) => (
          <TextInput
            testID="discount-code-input"
            value={value}
            onChangeText={onChange}
            placeholder="Enter your promo code"
            style={discountCodeStyles.input}
            editable={!isSubmitted}
          />
        )}
      />
      <TouchableOpacity
        testID="submit-button"
        onPress={isSubmitted ? handleClear : handleSubmit(onSubmitForm)}
        style={discountCodeStyles.button}>
        {isSubmitted ? (
          <TrashIcon color={colors.light} />
        ) : (
          <ArrowRightIcon color={colors.light} />
        )}
      </TouchableOpacity>
    </View>
  );
});

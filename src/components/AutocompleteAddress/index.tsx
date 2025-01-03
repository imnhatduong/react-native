import { memo, useCallback, useState, ComponentProps } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
} from 'react-native';
import {
  Control,
  FieldValues,
  Path,
  RegisterOptions,
  UseFormClearErrors,
  useController,
} from 'react-hook-form';

// Components
import { Input } from '../Input';
import { Text } from '../Text';

// Interfaces
import { Address, AddressResponse } from '@/interfaces';

// Utils
import { formatAddress } from '@/utils';

// Services
import { searchAddress } from '@/services';

// Styles
import { autocompleteStyles } from './styles';

interface AutocompleteAddressProps<T extends FieldValues, K extends Path<T>>
  extends ComponentProps<typeof Input> {
  name: K;
  control: Control<T>;
  rules?: RegisterOptions<T, K>;
  containerStyle?: StyleProp<ViewStyle>;
  clearErrors: UseFormClearErrors<T>;
  onAddressSelect?: (address: Address) => void;
}

export const AutocompleteAddress = memo(
  <T extends FieldValues, K extends Path<T>>({
    name,
    control,
    rules,
    containerStyle,
    clearErrors,
    onAddressSelect,
    ...rest
  }: AutocompleteAddressProps<T, K>) => {
    const [results, setResults] = useState<AddressResponse[]>([]);

    const {
      field: { onChange, onBlur, value },
      fieldState: { error },
    } = useController({
      name,
      control,
      rules,
    });

    const handleInputChange = useCallback(
      async (text: string) => {
        onChange(text);
        clearErrors(name);

        if (text.length > 2) {
          const data = await searchAddress(text);
          setResults(data);
        } else {
          setResults([]);
        }
      },
      [clearErrors, name, onChange],
    );

    const handleSelectAddress = useCallback(
      (item: AddressResponse) => {
        const formattedAddress = formatAddress(item);
        onChange(formattedAddress);
        clearErrors(name);
        setResults([]);
        onAddressSelect?.(item);
      },
      [clearErrors, name, onChange, onAddressSelect],
    );

    return (
      <View style={[autocompleteStyles.container, containerStyle]}>
        <Input
          onBlur={onBlur}
          onChangeText={handleInputChange}
          value={value}
          errorMessage={error?.message}
          {...rest}
        />
        {results.length > 0 && (
          <FlatList
            data={results}
            style={autocompleteStyles.resultsList}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={autocompleteStyles.resultItem}
                onPress={() => handleSelectAddress(item)}>
                <Text size="sm">{formatAddress(item)}</Text>
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    );
  },
);

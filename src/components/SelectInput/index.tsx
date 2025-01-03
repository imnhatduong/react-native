import { memo, useCallback, useState, ComponentProps } from 'react';
import { View, FlatList, TouchableOpacity } from 'react-native';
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

// Services
import { searchAddress } from '@/services';

// Interfaces
import { Address, AddressResponse } from '@/interfaces';
import { selectInputStyles } from './styles';

interface SelectInputProps<T extends FieldValues, K extends Path<T>>
  extends ComponentProps<typeof Input> {
  name: K;
  control: Control<T>;
  rules?: RegisterOptions<T, K>;
  clearErrors: UseFormClearErrors<T>;
  type: 'country' | 'city' | 'district';
}

export const SelectInput = memo(
  <T extends FieldValues, K extends Path<T>>({
    name,
    control,
    rules,
    clearErrors,
    type,
    ...rest
  }: SelectInputProps<T, K>) => {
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
          const addresses = await searchAddress(text);
          const filtered = addresses.filter(address => {
            switch (type) {
              case 'country':
                return address.country;
              case 'city':
                return address.city;
              case 'district':
                return address.district;
              default:
                return true;
            }
          });
          setResults(filtered);
        } else {
          setResults([]);
        }
      },
      [clearErrors, name, onChange, type],
    );

    const handleSelect = useCallback(
      (address: Address) => {
        const selectedValue = (() => {
          switch (type) {
            case 'country':
              return address.country;
            case 'city':
              return address.city;
            case 'district':
              return address.district;
            default:
              return '';
          }
        })();

        onChange(selectedValue);
        clearErrors(name);
        setResults([]);
      },
      [clearErrors, name, onChange, type],
    );

    return (
      <View style={selectInputStyles.container}>
        <Input
          onBlur={onBlur}
          onChangeText={handleInputChange}
          value={value}
          errorMessage={error?.message}
          secureTextEntry={false}
          {...rest}
        />
        {results.length > 0 && (
          <FlatList
            data={results}
            style={selectInputStyles.resultsList}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={selectInputStyles.resultItem}
                onPress={() => handleSelect(item)}>
                <Text size="sm">{item[type]}</Text>
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    );
  },
);

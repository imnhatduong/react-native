import { memo } from 'react';
import { View } from 'react-native';

// Components
import { Button, Text } from '..';

// Icons
import { EditIcon } from '@/assets/icons';

// Styles
import { shippingAddressItemStyles } from './styles';

interface ShippingAddressItemProps {
  name: string;
  address: string;
  onEdit: () => void;
}

export const ShippingAddressItem = memo(
  ({ onEdit }: ShippingAddressItemProps) => {
    // TODO: Will crete Address type and format address to render it properly later

    return (
      <View style={shippingAddressItemStyles.container}>
        <View style={shippingAddressItemStyles.title}>
          <Text testID="name" variant="summary" size="md">
            Bruno Fernandes
          </Text>
          <Button
            testID="edit-button"
            variant="link"
            style={shippingAddressItemStyles.editButton}
            onPress={onEdit}>
            <EditIcon width={24} height={24} />
          </Button>
        </View>
        <View style={shippingAddressItemStyles.addressWrapper}>
          <Text
            testID="address"
            variant="paragraph"
            style={shippingAddressItemStyles.address}>
            25 rue Robert Latouche, Nice, 06200, Côte D’azur, France
          </Text>
        </View>
      </View>
    );
  },
);

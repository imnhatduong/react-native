import { useCallback, useState } from 'react';
import Config from 'react-native-config';
import { StyleSheet, View, Image } from 'react-native';

// Components
import {
  Button,
  Text,
  Input,
  Switch,
  Checkbox,
  Quantity,
  HeaderButton,
} from '@/components';

// Constants
import { SCREENS } from '@/constants';

// Interfaces
import { AuthStackScreenProps } from '@/interfaces';
import { ShoppingBagIcon } from '@/assets/icons';

const ActiveCard = require('@/assets/images/ActiveCard.png');

type LoginScreenProps = AuthStackScreenProps<typeof SCREENS.LOGIN>;

export const LoginScreen = ({ navigation }: LoginScreenProps) => {
  const [isEnabled, setIsEnabled] = useState(false);

  const handleRegister = useCallback(() => {
    navigation.navigate(SCREENS.SIGNUP);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Text>{`We are running on ${Config.ENVIRONMENT}`}</Text>
      <Button onPress={handleRegister}>Register</Button>

      <HeaderButton />
      <HeaderButton variant="primary" />

      <Image source={ActiveCard} />

      <Quantity
        value={0}
        onValueChange={value => console.log(value)}
        maxQuantity={100}
      />

      <ShoppingBagIcon />

      <Checkbox value={isEnabled} onValueChange={setIsEnabled} />

      <Switch value={isEnabled} onValueChange={setIsEnabled} />

      <Input label="Search" variant="blur" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5fcff',
  },
});

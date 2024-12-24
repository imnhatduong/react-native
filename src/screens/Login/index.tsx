import { useCallback } from 'react';
import Config from 'react-native-config';
import { StyleSheet, View } from 'react-native';

// Components
import { Button, Text } from '@/components';

// Constants
import { SCREENS } from '@/constants';

// Interfaces
import { AppStackScreenProps } from '@/interfaces';
import { Input } from '@/components/Input';
import { ArrowDownIcon } from '@/assets/icons';

type LoginScreenProps = AppStackScreenProps<typeof SCREENS.LOGIN>;

export const LoginScreen = ({ navigation }: LoginScreenProps) => {
  const handleRegister = useCallback(() => {
    navigation.navigate(SCREENS.REGISTER);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Text>{`We are running on ${Config.ENVIRONMENT}`}</Text>
      <Button onPress={handleRegister}>Register</Button>

      <Input label="Search" variant="primary" icon={<ArrowDownIcon />} />

      <Input label="Search" icon={<ArrowDownIcon />} />

      <Input disabled label="Email" placeholder="Enter your email" />

      <Input label="Password" secureTextEntry />

      <Input label="Password" errorMessage="{passwordError}" secureTextEntry />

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

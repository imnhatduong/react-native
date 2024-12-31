import { useCallback } from 'react';

// Constants
import { SCREENS } from '@/constants';

// Components
import { LoginForm } from '@/components';

// Layouts
import { AccessLayout } from '@/layouts';

// Interfaces
import { AuthStackScreenProps } from '@/interfaces';

type LoginScreenProps = AuthStackScreenProps<typeof SCREENS.LOGIN>;

export const LoginScreen = ({ navigation }: LoginScreenProps) => {
  const handleRegister = useCallback(() => {
    navigation.navigate(SCREENS.SIGNUP);
  }, [navigation]);

  return (
    <AccessLayout mainTitle="Hello !" subTitle="Welcome back">
      <LoginForm onRegister={handleRegister} />
    </AccessLayout>
  );
};

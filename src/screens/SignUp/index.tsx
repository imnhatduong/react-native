import { useCallback } from 'react';

// Components
import { SignUpForm } from '@/components';

// Constants
import { SCREENS } from '@/constants';

// Interfaces
import { AuthStackScreenProps } from '@/interfaces';
import { AccessLayout } from '@/layouts';

type SignUpScreenProps = AuthStackScreenProps<typeof SCREENS.SIGNUP>;

export const SignUpScreen = ({ navigation }: SignUpScreenProps) => {
  const handleLogin = useCallback(() => {
    navigation.navigate(SCREENS.LOGIN);
  }, [navigation]);

  return (
    <AccessLayout subTitle="Welcome">
      <SignUpForm onLogin={handleLogin} />
    </AccessLayout>
  );
};

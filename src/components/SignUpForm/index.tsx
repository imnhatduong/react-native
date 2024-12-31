import { useForm } from 'react-hook-form';
import { View } from 'react-native';

// Constants
import { VALIDATIONS } from '@/constants';

// Components
import { Button, InputController, Text } from '..';

// Styles
import { signUpFormStyles } from './styles';

interface LoginFormProps {
  onLogin: () => void;
}

interface SignUpFormValues {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export const SignUpForm = ({ onLogin }: LoginFormProps) => {
  const { control, clearErrors, getValues } = useForm<SignUpFormValues>({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  return (
    <View style={signUpFormStyles.container}>
      <View style={signUpFormStyles.form}>
        <InputController
          testID="name-input"
          name="name"
          control={control}
          label="Name"
          variant="primary"
          rules={VALIDATIONS.username}
          clearErrors={clearErrors}
        />
        <InputController
          testID="email-input"
          name="email"
          control={control}
          label="Email"
          variant="primary"
          rules={VALIDATIONS.email}
          clearErrors={clearErrors}
        />
        <InputController
          testID="password-input"
          name="password"
          label="Password"
          secureTextEntry
          variant="primary"
          control={control}
          rules={VALIDATIONS.password}
          clearErrors={clearErrors}
        />
        <InputController
          testID="confirm-password-input"
          name="confirmPassword"
          label="Confirm Password"
          secureTextEntry
          variant="primary"
          control={control}
          rules={VALIDATIONS.confirmPassword(getValues('password'))}
          clearErrors={clearErrors}
        />
      </View>
      <Button variant="primary" style={signUpFormStyles.submitButton}>
        SIGN UP
      </Button>
      <View style={signUpFormStyles.linkContainer}>
        <Text variant="label" style={signUpFormStyles.linkLabel}>
          Already have an account?
        </Text>
        <Button
          variant="link"
          style={signUpFormStyles.linkButton}
          textStyle={signUpFormStyles.linkButtonText}
          onPress={onLogin}>
          SIGN IN
        </Button>
      </View>
    </View>
  );
};

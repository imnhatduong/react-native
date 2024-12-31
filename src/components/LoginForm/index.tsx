import { useForm } from 'react-hook-form';
import { View } from 'react-native';

// Components
import { Button, InputController } from '..';

// Styles
import { loginFormStyles } from './styles';

interface LoginFormProps {
  onRegister: () => void;
}

interface LoginFormValues {
  email?: string;
  password?: string;
}

export const LoginForm = ({ onRegister }: LoginFormProps) => {
  const { control, clearErrors } = useForm<LoginFormValues>({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  return (
    <View style={loginFormStyles.container}>
      <View style={loginFormStyles.form}>
        <InputController
          testID="email-input"
          name="email"
          control={control}
          label="Email"
          variant="primary"
          rules={{ required: 'Email is required' }}
          clearErrors={clearErrors}
        />
        <InputController
          testID="password-input"
          name="password"
          label="Password"
          secureTextEntry
          variant="primary"
          control={control}
          rules={{ required: 'Password is required' }}
          clearErrors={clearErrors}
        />
      </View>
      <Button variant="link" style={loginFormStyles.linkButton}>
        Forgot Password
      </Button>
      <Button variant="primary" style={loginFormStyles.submitButton}>
        Login
      </Button>
      <Button
        variant="link"
        style={loginFormStyles.linkButton}
        onPress={onRegister}>
        SIGN UP
      </Button>
    </View>
  );
};

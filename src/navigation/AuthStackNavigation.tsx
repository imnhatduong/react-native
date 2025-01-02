import { createNativeStackNavigator } from '@react-navigation/native-stack';

// constants
import { SCREENS } from '@/constants';

// interfaces
import { AuthStackParamList } from '@/interfaces';

// screens
import { LoginScreen, SignUpScreen } from '@/screens';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();

export const AuthStackNavigation = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name={SCREENS.LOGIN} component={LoginScreen} />
    <AuthStack.Screen name={SCREENS.SIGNUP} component={SignUpScreen} />
  </AuthStack.Navigator>
);

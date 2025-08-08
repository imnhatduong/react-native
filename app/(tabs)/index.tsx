import { DateTimePicker } from '@/components/DateTimePicker';
import { OptimizedFlashListExample } from '@/components/OptimizedFlashList';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useNotification } from '@/context/NotificationContext';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as LocalAuthentication from 'expo-local-authentication';
import { useEffect, useState } from 'react';
import { Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const { expoPushToken, notification, error } = useNotification();

  // if (error) {
  //   return (
  //     <SafeAreaView style={{ flex: 1 }}>
  //       <ThemedText>Error: {error.message}</ThemedText>
  //       <DateTimePicker />
  //     </SafeAreaView>
  //   );
  // }

  console.log(JSON.stringify(notification, null, 2));

  const [isBiometricSupported, setIsBiometricSupported] = useState(false);

  const fallBackToDefaultAuth = () => {
    console.log('Fall back to password authentication');
  };

  const alertComponent = (
    title: string,
    message: string,
    textButton: string,
    onPress?: () => void,
  ) => {
    return Alert.alert(title, message, [
      { text: textButton, onPress: onPress },
    ]);
  };

  const loggedInAlert = () =>
    Alert.alert('You are logged in', '!!!!!!', [
      {
        text: 'Back',
        onPress: () => console.log('Cancel Pressed'),
        style: 'cancel',
      },
      {
        text: 'OK',
        onPress: () => console.log('OK Pressed'),
      },
    ]);

  const handleBiometricAuth = async () => {
    const isBiometricAvailable = await LocalAuthentication.hasHardwareAsync();

    if (!isBiometricAvailable) {
      return alertComponent(
        'Please enter your password',
        'Biometric authentication is not supported',
        'OK',
        () => fallBackToDefaultAuth(),
      );
    }

    if (isBiometricAvailable) {
      await LocalAuthentication.supportedAuthenticationTypesAsync();
    }

    const savedBiometrics = await LocalAuthentication.isEnrolledAsync();

    if (!savedBiometrics) {
      return alertComponent(
        'Biometric record not found',
        'Please login with your password',
        'OK',
        () => fallBackToDefaultAuth(),
      );
    }

    const biometricAuth = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Login with biometric',
      cancelLabel: 'Cancel',
      disableDeviceFallback: true,
    });

    if (biometricAuth) {
      loggedInAlert();
    }
  };

  useEffect(() => {
    const init = async () => {
      const compatible = await LocalAuthentication.hasHardwareAsync();

      setIsBiometricSupported(compatible);
    };

    init();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ThemedText type="subtitle">Your push token:</ThemedText>
      <ThemedText>{expoPushToken}</ThemedText>
      <ThemedText type="subtitle">Latest notification:</ThemedText>
      <ThemedText>{notification?.request.content.title}</ThemedText>
      <ThemedText>
        {JSON.stringify(notification?.request.content.data, null, 2)}
      </ThemedText>
      <DateTimePicker />

      {
        <ThemedText type="subtitle">
          {isBiometricSupported
            ? 'Your device is compatible with biometric'
            : 'Face or Fingerprint scanner is available'}
        </ThemedText>
      }
      <ThemedView
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: 8,
        }}
      >
        <TouchableOpacity
          style={{
            alignItems: 'center',
            backgroundColor: '#000',
            padding: 8,
            borderRadius: 8,
          }}
        >
          <ThemedText style={{ color: '#fff' }}>Login by Password</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleBiometricAuth}>
          <MaterialCommunityIcons name="fingerprint" size={50} color="black" />
        </TouchableOpacity>
      </ThemedView>
      <ThemedView
        style={{
          height: 400,
        }}
      >
        {/* <FlashListBase /> */}
        <OptimizedFlashListExample />
      </ThemedView>
    </SafeAreaView>
  );
}

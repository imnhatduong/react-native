import { DateTimePicker } from '@/components/DateTimePicker';
import { ThemedText } from '@/components/ThemedText';
import { useNotification } from '@/context/NotificationContext';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const { expoPushToken, notification, error } = useNotification();

  if (error) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <ThemedText>Error: {error.message}</ThemedText>
        <DateTimePicker />
      </SafeAreaView>
    );
  }

  console.log(JSON.stringify(notification, null, 2));

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ThemedText type="subtitle">Your push token:</ThemedText>
      <ThemedText>{expoPushToken}</ThemedText>
      <ThemedText type="subtitle">Latest notification:</ThemedText>
      <ThemedText>{notification?.request.content.title}</ThemedText>
      <ThemedText>
        {JSON.stringify(notification?.request.content.data, null, 2)}
      </ThemedText>
    </SafeAreaView>
  );
}

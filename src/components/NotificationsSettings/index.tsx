import { memo } from 'react';
import { View } from 'react-native';

// Components
import { Switch, Text } from '..';

// Styles
import { notificationsSettingsStyles } from './styles';

interface NotificationItem {
  key: string;
  label: string;
  enabled: boolean;
  disabled: boolean;
  onChange: (value: boolean) => void;
}

interface NotificationsSettingsProps {
  notifications: NotificationItem[];
}

export const NotificationsSettings = memo(
  ({ notifications }: NotificationsSettingsProps) => (
    <View style={notificationsSettingsStyles.container}>
      <View style={notificationsSettingsStyles.header}>
        <Text
          variant="label"
          size="md"
          style={notificationsSettingsStyles.name}>
          Notifications
        </Text>
      </View>
      <View style={notificationsSettingsStyles.form}>
        {notifications.map(({ key, label, enabled, disabled, onChange }) => (
          <View key={key} style={notificationsSettingsStyles.item}>
            <Text variant="label" size="sm">
              {label}
            </Text>
            <Switch
              disabled={disabled}
              value={enabled}
              onValueChange={onChange}
            />
          </View>
        ))}
      </View>
    </View>
  ),
);

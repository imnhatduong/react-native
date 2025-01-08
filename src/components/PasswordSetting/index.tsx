import { memo } from 'react';
import { View } from 'react-native';

// Components
import { Button, Input, Text } from '..';

// Icons
import { EditIcon } from '@/assets/icons';

// Styles
import { passwordSettingStyles } from './styles';

interface PasswordSettingProps {
  onEdit: () => void;
}

export const PasswordSetting = memo(({ onEdit }: PasswordSettingProps) => (
  <View style={passwordSettingStyles.container}>
    <View style={passwordSettingStyles.header}>
      <Text variant="label" size="md" style={passwordSettingStyles.name}>
        Password
      </Text>
      <Button
        testID="edit-button"
        variant="link"
        style={passwordSettingStyles.editButton}
        onPress={onEdit}>
        <EditIcon testID="edit-icon" width={24} height={24} />
      </Button>
    </View>
    <View style={passwordSettingStyles.form}>
      <Input
        label="Password"
        value="***************"
        variant="blur"
        editable={false}
      />
    </View>
  </View>
));

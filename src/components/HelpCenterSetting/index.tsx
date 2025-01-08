import { memo } from 'react';
import { View } from 'react-native';

// Components
import { InfoBar, Text } from '..';

// Styles
import { helpCenterSettingStyles } from './styles';

interface HelpCenterSettingProps {
  onHelp: () => void;
}

export const HelpCenterSetting = memo(({ onHelp }: HelpCenterSettingProps) => (
  <View style={helpCenterSettingStyles.container}>
    <View style={helpCenterSettingStyles.header}>
      <Text variant="label" size="md" style={helpCenterSettingStyles.name}>
        Help Center
      </Text>
    </View>
    <View style={helpCenterSettingStyles.form}>
      <InfoBar
        title="FAQ"
        onPress={onHelp}
        style={helpCenterSettingStyles.item}
      />
    </View>
  </View>
));

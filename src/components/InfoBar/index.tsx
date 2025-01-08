import { memo } from 'react';
import { View, TouchableOpacity, ViewStyle } from 'react-native';

// Components
import { Text } from '..';

// Icons
import { ArrowRightIcon } from '@/assets/icons';

// Styles
import { infoBarStyles } from './styles';

interface InfoBarProps {
  description?: string;
  style?: ViewStyle;
  title: string;
  onPress: () => void;
}

export const InfoBar = memo(
  ({ title, style, description, onPress }: InfoBarProps) => (
    <TouchableOpacity
      testID="info-bar"
      activeOpacity={0.8}
      style={[infoBarStyles.container, style]}
      onPress={onPress}>
      <View style={infoBarStyles.content}>
        <Text variant="summary" size="md">
          {title}
        </Text>
        {description && (
          <Text variant="paragraph" size="xs">
            {description}
          </Text>
        )}
      </View>
      <ArrowRightIcon />
    </TouchableOpacity>
  ),
);

import { memo } from 'react';
import { View, TouchableOpacity } from 'react-native';

// Components
import { Text } from '..';

// Icons
import { ArrowRightIcon } from '@/assets/icons';

// Styles
import { infoBarStyles } from './styles';

interface InfoBarProps {
  description?: string;
  title: string;
  onPress: () => void;
}

export const InfoBar = memo(({ title, description, onPress }: InfoBarProps) => (
  <TouchableOpacity
    testID="info-bar"
    activeOpacity={0.8}
    style={infoBarStyles.container}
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
));

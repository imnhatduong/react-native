import { memo } from 'react';
import { View } from 'react-native';

// Components
import { Text } from '..';

// Styles
import { headerTitleBaseStyles, headerTitleStyles } from './styles';

interface HeaderTitleProps {
  subTitle?: string;
  variant?: 'default' | 'multiLine';
  title: string;
}

export const HeaderTitle = memo(
  ({ title, subTitle, variant = 'default' }: HeaderTitleProps) => (
    <View style={headerTitleBaseStyles.wrapper}>
      <Text
        variant="title"
        size={variant === 'multiLine' ? 'md' : 'sm'}
        style={headerTitleStyles[variant].title}>
        {title}
      </Text>
      {subTitle && (
        <Text
          size="md"
          style={[
            headerTitleBaseStyles.subTitle,
            headerTitleStyles[variant].subTitle,
          ]}>
          {subTitle}
        </Text>
      )}
    </View>
  ),
);

import { ReactNode, memo } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

// Icons
import { LogoIcon } from '@/assets/icons';

// Components
import { Text } from '@/components';

// Styles
import { accessLayoutStyles } from './styles';

interface AccessLayoutProps {
  mainTitle?: string;
  subTitle?: string;
  children: ReactNode;
}

export const AccessLayout = memo(
  ({ mainTitle, subTitle, children }: AccessLayoutProps) => (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={accessLayoutStyles.container}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={accessLayoutStyles.scrollView}>
        <View style={accessLayoutStyles.header}>
          <View style={accessLayoutStyles.logo}>
            <View style={accessLayoutStyles.indicator} />
            <LogoIcon width={64} height={64} />
            <View style={accessLayoutStyles.indicator} />
          </View>
          <View style={accessLayoutStyles.title}>
            {mainTitle && (
              <Text size="3xl" style={accessLayoutStyles.mainTitle}>
                {mainTitle}
              </Text>
            )}
            {subTitle && (
              <Text size="xxl" style={accessLayoutStyles.subTitle}>
                {subTitle}
              </Text>
            )}
          </View>
        </View>

        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  ),
);

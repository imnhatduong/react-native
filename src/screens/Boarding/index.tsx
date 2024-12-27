import { useCallback } from 'react';
import { ImageBackground, View } from 'react-native';

// Components
import { Button, Text } from '@/components';

// Constants
import { SCREENS } from '@/constants';

// Interfaces
import { AppStackScreenProps } from '@/interfaces';

// Styles
import { boardingStyles } from './styles';

// Assets
const BoardingImage = require('@/assets/images/Boarding.png');

type BoardingScreenProps = AppStackScreenProps<typeof SCREENS.BOARDING>;

export const BoardingScreen = ({ navigation }: BoardingScreenProps) => {
  const handleNavigateLogin = useCallback(() => {
    navigation.replace(SCREENS.AUTH_STACK, {
      screen: SCREENS.LOGIN,
    });
  }, [navigation]);

  return (
    <View style={boardingStyles.container}>
      <ImageBackground
        source={BoardingImage}
        resizeMode="cover"
        style={boardingStyles.image}>
        <View style={boardingStyles.contentContainer}>
          <Text size="xxl" variant="heading" style={boardingStyles.heading}>
            Make your
          </Text>
          <Text variant="title" size="3xl" style={boardingStyles.title}>
            Home beautiful
          </Text>
          <Text variant="paragraph" size="md" style={boardingStyles.paragraph}>
            The best simple place where you discover most wonderful furnitures
            and make your home beautiful
          </Text>
        </View>
        <Button
          variant="primary"
          style={boardingStyles.button}
          textStyle={boardingStyles.buttonText}
          onPress={handleNavigateLogin}>
          Get Started
        </Button>
      </ImageBackground>
    </View>
  );
};

import { CartIcon, SearchIcon } from '@/assets/icons';
import { colors } from '@/themes';
import { View } from 'react-native';
import { HeaderButton, HeaderTitle } from '..';
import { homeHeaderBaseStyles } from './styles';

export const HomeHeader = () => (
  <View style={homeHeaderBaseStyles.wrapper}>
    <HeaderButton icon={<SearchIcon color={colors.text.secondary} />} />
    <HeaderTitle title="Make home" variant="multiLine" subTitle="Make home" />
    <HeaderButton icon={<CartIcon color={colors.text.secondary} />} />
  </View>
);

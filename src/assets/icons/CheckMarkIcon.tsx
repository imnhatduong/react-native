import { Path, Svg, SvgProps } from 'react-native-svg';

// Themes
import { colors } from '@/themes';

export const CheckMarkIcon = ({
  width = 15,
  height = 13,
  color = colors.dark,
  ...rest
}: SvgProps) => (
  <Svg
    viewBox="0 0 15 13"
    fill="none"
    width={width}
    height={height}
    color={color}
    {...rest}>
    <Path
      d="M4.767 9.968L1.21 6.236 0 7.498 4.767 12.5 15 1.762 13.798.5 4.767 9.968z"
      fill="currentColor"
    />
  </Svg>
);

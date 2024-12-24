import { Path, Svg, SvgProps } from 'react-native-svg';

// Themes
import { colors } from '@/themes';

export const LogoutIcon = ({
  width = 24,
  height = 24,
  color = colors.dark,
  ...rest
}: SvgProps) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    width={width}
    height={height}
    color={color}
    {...rest}>
    <Path
      d="M15.016 7.39v-.934a3.685 3.685 0 00-3.685-3.685H6.456a3.685 3.685 0 00-3.684 3.685v11.13a3.685 3.685 0 003.684 3.686h4.885a3.675 3.675 0 003.675-3.674v-.944M21.81 12.021H9.769M18.881 9.106l2.928 2.915-2.928 2.916"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

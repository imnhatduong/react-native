import { Path, Svg, SvgProps } from 'react-native-svg';

// Themes
import { colors } from '@/themes';

export const SmallPlusIcon = ({
  width = 14,
  height = 14,
  color = colors.dark,
  ...rest
}: SvgProps) => (
  <Svg
    viewBox="0 0 14 14"
    fill="none"
    width={width}
    height={height}
    color={color}
    {...rest}>
    <Path
      d="M13 8H8v5c0 .55-.45 1-1 1s-1-.45-1-1V8H1c-.55 0-1-.45-1-1s.45-1 1-1h5V1c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1z"
      fill="currentColor"
    />
  </Svg>
);

import { ClipPath, Defs, G, Path, Svg, SvgProps } from 'react-native-svg';

// Themes
import { colors } from '@/themes';

export const ClockIcon = ({
  width = 20,
  height = 20,
  color = colors.dark,
  ...rest
}: SvgProps) => (
  <Svg
    viewBox="0 0 20 20"
    fill="none"
    width={width}
    height={height}
    color={color}
    {...rest}>
    <G
      clipPath="url(#clip0_313_1384)"
      stroke={color}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round">
      <Path d="M10 18.333a8.333 8.333 0 100-16.666 8.333 8.333 0 000 16.666z" />
      <Path d="M10 5v5l3.333 1.667" />
    </G>
    <Defs>
      <ClipPath id="clip0_313_1384">
        <Path fill="#fff" d="M0 0H20V20H0z" />
      </ClipPath>
    </Defs>
  </Svg>
);

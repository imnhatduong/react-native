import { ClipPath, Defs, G, Path, Svg, SvgProps } from 'react-native-svg';

// Themes
import { colors } from '@/themes';

export const ArrowDownIcon = ({
  width = 20,
  height = 21,
  color = colors.dark,
  ...rest
}: SvgProps) => (
  <Svg
    viewBox="0 0 20 21"
    fill="none"
    width={width}
    height={height}
    color={color}
    {...rest}>
    <G clipPath="url(#clip0_313_739)">
      <Path
        d="M6.175 7.658L10 11.475l3.825-3.817L15 8.833l-5 5-5-5 1.175-1.175z"
        fill="currentColor"
      />
    </G>
    <Defs>
      <ClipPath id="clip0_313_739">
        <Path fill="#fff" transform="translate(0 .5)" d="M0 0H20V20H0z" />
      </ClipPath>
    </Defs>
  </Svg>
);

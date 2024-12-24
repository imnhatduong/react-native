import { Mask, Path, Svg, SvgProps } from 'react-native-svg';

// Themes
import { colors } from '@/themes';

export const PlusIcon = ({
  width = 24,
  height = 25,
  color = colors.dark,
  ...rest
}: SvgProps) => (
  <Svg
    viewBox="0 0 24 25"
    fill="none"
    width={width}
    height={height}
    color={color}
    {...rest}>
    <Path
      d="M19 11.5h-6v-6a1 1 0 10-2 0v6H5a1 1 0 100 2h6v6a1 1 0 102 0v-6h6a1 1 0 100-2z"
      fill="currentColor"
    />
    <Mask
      maskType="luminance"
      maskUnits="userSpaceOnUse"
      x={4}
      y={4}
      width={16}
      height={17}>
      <Path
        d="M19 11.5h-6v-6a1 1 0 10-2 0v6H5a1 1 0 100 2h6v6a1 1 0 102 0v-6h6a1 1 0 100-2z"
        fill="#fff"
      />
    </Mask>
  </Svg>
);

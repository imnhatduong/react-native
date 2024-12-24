import { Path, Svg, SvgProps } from 'react-native-svg';

// Themes
import { colors } from '@/themes';

interface BellIconProps extends SvgProps {
  variant?: 'solid' | 'outline';
}

export const BellIcon = ({
  width = 24,
  height = 24,
  color = colors.gray,
  variant = 'solid',
  ...rest
}: BellIconProps) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    width={width}
    height={height}
    color={color}
    {...rest}>
    {variant === 'solid' ? (
      <Path
        d="M18 8A6 6 0 106 8c0 7-3 9-3 9h18s-3-2-3-9zM13.73 21a1.999 1.999 0 01-3.46 0"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ) : (
      <>
        <Path
          d="M18 8A6 6 0 106 8c0 7-3 9-3 9h18s-3-2-3-9z"
          fill="currentColor"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M13.73 21a1.999 1.999 0 01-3.46 0"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    )}
  </Svg>
);

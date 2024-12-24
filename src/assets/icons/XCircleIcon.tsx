import { Path, Svg, SvgProps } from 'react-native-svg';

// Themes
import { colors } from '@/themes';

export const XCircleIcon = ({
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
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zm-.256-11.088l2.533-2.533a.77.77 0 111.087 1.088L12.831 12l2.534 2.533a.77.77 0 01-1.088 1.088l-2.533-2.533L9.21 15.62a.77.77 0 11-1.088-1.088L10.656 12 8.123 9.467A.77.77 0 019.21 8.379l2.533 2.533zM3.538 12a8.461 8.461 0 1016.923 0 8.461 8.461 0 00-16.923 0z"
      fill="currentColor"
    />
  </Svg>
);

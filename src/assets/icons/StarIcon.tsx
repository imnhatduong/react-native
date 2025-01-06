import { Path, Svg, SvgProps } from 'react-native-svg';

// Themes
import { colors } from '@/themes';

export const StarIcon = ({
  width = 16,
  height = 16,
  color = colors.warning,
  ...rest
}: SvgProps) => (
  <Svg
    viewBox="0 0 16 16"
    fill="none"
    width={width}
    height={height}
    color={color}
    {...rest}>
    <Path
      d="M15.986 6.18a.287.287 0 00-.232-.195l-5.18-.753L8.257.537a.286.286 0 00-.514 0L5.426 5.232l-5.18.753a.287.287 0 00-.16.488l3.75 3.655-.886 5.16a.287.287 0 00.416.302L8 13.154l4.634 2.436a.288.288 0 00.302-.022.286.286 0 00.114-.28l-.886-5.16 3.75-3.655a.287.287 0 00.072-.293z"
      fill="currentColor"
    />
  </Svg>
);

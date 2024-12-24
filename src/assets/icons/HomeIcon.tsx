import { Path, Svg, SvgProps } from 'react-native-svg';

// Themes
import { colors } from '@/themes';

interface HomeIconProps extends SvgProps {
  variant?: 'solid' | 'outline';
}

export const HomeIcon = ({
  width = 24,
  height = 24,
  color = colors.gray,
  variant = 'solid',
  ...rest
}: HomeIconProps) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    width={width}
    height={height}
    color={color}
    {...rest}>
    <Path
      d="M22 12.667a.666.666 0 01-.473-.194L12 2.94l-9.527 9.533a.666.666 0 01-.94-.94l10-10a.667.667 0 01.94 0l10 10A.666.666 0 0122 12.667z"
      fill="currentColor"
    />
    {variant === 'solid' ? (
      <Path
        d="M10 15.25h-.75v6.667H5.333a.583.583 0 01-.583-.584V13.53l7.252-7.276 7.248 7.23v7.85a.583.583 0 01-.583.583H14.75V15.25H10z"
        stroke={color}
        strokeWidth={1.5}
      />
    ) : (
      <Path
        d="M12 5.193L4 13.22v8.113a1.333 1.333 0 001.333 1.334H10V16h4v6.667h4.667A1.333 1.333 0 0020 21.333v-8.16l-8-7.98z"
        fill="currentColor"
      />
    )}
  </Svg>
);

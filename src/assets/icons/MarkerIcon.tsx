import { Path, Svg, SvgProps } from 'react-native-svg';

// Themes
import { colors } from '@/themes';

interface MarkerIconProps extends SvgProps {
  variant?: 'solid' | 'outline';
}

export const MarkerIcon = ({
  width = 24,
  height = 24,
  color = colors.gray,
  variant = 'solid',
  ...rest
}: MarkerIconProps) => (
  <Svg
    viewBox="0 0 24 24"
    fill="none"
    width={width}
    height={height}
    color={color}
    {...rest}>
    {variant === 'solid' ? (
      <Path
        d="M4.997 21.25h0c-.079 0-.131-.034-.156-.069a.517.517 0 01-.091-.317V3.698c0-.431.465-.948 1.132-.948h12.303c.63 0 1.065.483 1.065.948v17.166c0 .24-.069.324-.087.344-.022.022-.057.042-.116.042-.064 0-.186-.025-.381-.182h0l-5.486-4.406a1.826 1.826 0 00-1.139-.382c-.394 0-.812.12-1.137.38l-.001.001L5.4 21.068l-.002.001c-.181.146-.325.18-.4.18z"
        stroke={color}
        strokeWidth={1.5}
      />
    ) : (
      <Path
        d="M17.412 2H6.647C5.77 2 5 2.777 5 3.698v17.166c0 .308.08.565.208.763a.79.79 0 00.665.373c.25 0 .516-.12.762-.347l4.817-4.408a.87.87 0 01.584-.215c.222 0 .436.078.585.216l4.8 4.407c.247.227.495.347.745.347.422 0 .834-.351.834-1.136V3.698C19 2.778 18.288 2 17.412 2z"
        fill="currentColor"
      />
    )}
  </Svg>
);

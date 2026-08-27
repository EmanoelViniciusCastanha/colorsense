import {
  Canvas,
  Circle,
  ColorMatrix,
  Group,
  Image,
  LinearToSRGBGamma,
  SRGBToLinearGamma,
  type SkImage,
} from '@shopify/react-native-skia'

import type { SkiaColorMatrix } from '@/features/correction/types/correction-profile'
import { useTheme } from '@/hooks/use-theme'
import type { Point, Size } from '@/shared/types/geometry'

interface CorrectedImageProps {
  image: SkImage
  size: Size
  matrix: SkiaColorMatrix | null
  marker: Point | null
}

export function CorrectedImage({ image, size, matrix, marker }: CorrectedImageProps) {
  const { colors } = useTheme()

  return (
    <Canvas style={{ width: size.width, height: size.height }}>
      <Image image={image} x={0} y={0} width={size.width} height={size.height} fit="contain">
        {matrix ? (
          <LinearToSRGBGamma>
            <ColorMatrix matrix={[...matrix]}>
              <SRGBToLinearGamma />
            </ColorMatrix>
          </LinearToSRGBGamma>
        ) : null}
      </Image>
      {marker ? (
        <Group>
          <Circle
            cx={marker.x}
            cy={marker.y}
            r={16}
            color={colors.onInk}
            style="stroke"
            strokeWidth={6}
          />
          <Circle
            cx={marker.x}
            cy={marker.y}
            r={16}
            color={colors.ink}
            style="stroke"
            strokeWidth={2.5}
          />
          <Circle cx={marker.x} cy={marker.y} r={3} color={colors.ink} />
        </Group>
      ) : null}
    </Canvas>
  )
}

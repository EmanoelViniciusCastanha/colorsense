import { memo, useMemo } from 'react'
import Svg, { Circle } from 'react-native-svg'

import { getPlate } from '@/features/screening/functions/generate-plate'
import type { PlateSpec } from '@/features/screening/types/plate'
import { useTheme } from '@/hooks/use-theme'

interface PlateViewProps {
  spec: PlateSpec
  size: number
  label: string
}

export const PlateView = memo(function PlateView({ spec, size, label }: PlateViewProps) {
  const { colors } = useTheme()
  const plate = useMemo(() => getPlate(spec), [spec])
  const half = size / 2
  const radius = half - 4

  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
    >
      <Circle
        cx={half}
        cy={half}
        r={half - 1}
        fill={colors.surface}
        stroke={colors.line}
        strokeWidth={1}
      />
      {plate.dots.map((dot, index) => (
        <Circle
          key={index}
          cx={half + dot.x * radius}
          cy={half + dot.y * radius}
          r={dot.r * radius}
          fill={dot.fill}
        />
      ))}
    </Svg>
  )
})

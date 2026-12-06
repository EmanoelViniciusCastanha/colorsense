import { memo, useMemo } from 'react'
import { Image, StyleSheet } from 'react-native'
import Svg, { Circle } from 'react-native-svg'

import { getGeneratedPlate } from '@/features/screening/functions/generate-plate'
import type { GeneratedPlateSpec, ScreeningPlate } from '@/features/screening/types/plate'
import { useTheme } from '@/hooks/use-theme'

interface PlateViewProps {
  plate: ScreeningPlate
  size: number
  label: string
}

const GeneratedPlateView = memo(function GeneratedPlateView({
  spec,
  size,
  label,
}: {
  spec: GeneratedPlateSpec
  size: number
  label: string
}) {
  const { colors } = useTheme()
  const plate = useMemo(() => getGeneratedPlate(spec), [spec])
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

export function PlateView({ plate, size, label }: PlateViewProps) {
  if (plate.source === 'generated') {
    return <GeneratedPlateView spec={plate.spec} size={size} label={label} />
  }
  return (
    <Image
      source={plate.image}
      style={[styles.image, { width: size, height: size }]}
      resizeMode="contain"
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
    />
  )
}

const styles = StyleSheet.create({
  image: {
    borderRadius: 9999,
  },
})

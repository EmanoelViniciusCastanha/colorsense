import { memo, useMemo } from 'react'
import { Image, StyleSheet } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'

import { getGeneratedPlate } from '@/features/screening/functions/generate-plate'
import { plateDotPaths } from '@/features/screening/functions/plate-paths'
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
  const half = size / 2
  const paths = useMemo(
    () => plateDotPaths(getGeneratedPlate(spec).dots, half, half - 4),
    [spec, half],
  )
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
      {paths.map((path) => (
        <Path key={path.fill} d={path.d} fill={path.fill} />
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

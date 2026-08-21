import type { Chromaticity } from '@/features/screening/types/chromaticity'
import type { DeficiencyType } from '@/shared/constants/deficiency-types'
import type { Mat3 } from '@/shared/types/color'

export const rgbToXyzMatrix: Mat3 = [
  [0.4124564, 0.3575761, 0.1804375],
  [0.2126729, 0.7151522, 0.072175],
  [0.0193339, 0.119192, 0.9503041],
]

export const xyzToRgbMatrix: Mat3 = [
  [3.2404542, -1.5371385, -0.4985314],
  [-0.969266, 1.8760108, 0.041556],
  [0.0556434, -0.2040259, 1.0572252],
]

export const whitePoint: Chromaticity = { x: 0.3127, y: 0.329 }

export const copunctalPoints: Record<DeficiencyType, Chromaticity> = {
  protan: { x: 0.7465, y: 0.2535 },
  deutan: { x: 1.4, y: -0.4 },
  tritan: { x: 0.1748, y: 0 },
}

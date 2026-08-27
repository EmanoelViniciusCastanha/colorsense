import { machadoMatrices } from '@/features/correction/constants/machado-matrices'
import type { DeficiencyType } from '@/shared/constants/deficiency-types'
import { clamp } from '@/shared/functions/color-conversion'
import { identityMatrix, lerpMat } from '@/shared/functions/matrix'
import type { Mat3 } from '@/shared/types/color'

export function simulationMatrix(type: DeficiencyType, severity: number): Mat3 {
  const table = machadoMatrices[type]
  const position = clamp(severity, 0, 1) * 10
  const lower = Math.floor(position)
  const upper = Math.min(10, lower + 1)
  const low = table[lower] ?? identityMatrix
  const high = table[upper] ?? low
  return lerpMat(low, high, position - lower)
}

import {
  blueYellowRedistribution,
  redGreenRedistribution,
} from '@/features/correction/constants/redistribution-matrices'
import { simulationMatrix } from '@/features/correction/functions/simulation-matrix'
import type {
  CorrectionProfile,
  SkiaColorMatrix,
} from '@/features/correction/types/correction-profile'
import type { DeficiencyType } from '@/shared/constants/deficiency-types'
import { clamp, linearToRgb, rgbToLinear } from '@/shared/functions/color-conversion'
import {
  addMat,
  identityMatrix,
  multiplyMat,
  multiplyMatVec,
  scaleMat,
  subtractMat,
} from '@/shared/functions/matrix'
import type { Mat3, Rgb } from '@/shared/types/color'

export function redistributionMatrix(type: DeficiencyType): Mat3 {
  return type === 'tritan' ? blueYellowRedistribution : redGreenRedistribution
}

export function correctionMatrix(profile: CorrectionProfile): Mat3 {
  const intensity = clamp(profile.intensity, 0, 1)
  if (intensity === 0 || profile.severity <= 0) return identityMatrix
  const lostInformation = subtractMat(
    identityMatrix,
    simulationMatrix(profile.type, profile.severity),
  )
  const shift = multiplyMat(redistributionMatrix(profile.type), lostInformation)
  return addMat(identityMatrix, scaleMat(shift, intensity))
}

function applyInLinearSpace(matrix: Mat3, rgb: Rgb): Rgb {
  return linearToRgb(multiplyMatVec(matrix, rgbToLinear(rgb)))
}

export function simulateRgb(rgb: Rgb, type: DeficiencyType, severity: number): Rgb {
  return applyInLinearSpace(simulationMatrix(type, severity), rgb)
}

export function correctRgb(rgb: Rgb, profile: CorrectionProfile): Rgb {
  return applyInLinearSpace(correctionMatrix(profile), rgb)
}

export function toSkiaColorMatrix(matrix: Mat3): SkiaColorMatrix {
  return [
    ...[matrix[0][0], matrix[0][1], matrix[0][2], 0, 0],
    ...[matrix[1][0], matrix[1][1], matrix[1][2], 0, 0],
    ...[matrix[2][0], matrix[2][1], matrix[2][2], 0, 0],
    ...[0, 0, 0, 1, 0],
  ]
}

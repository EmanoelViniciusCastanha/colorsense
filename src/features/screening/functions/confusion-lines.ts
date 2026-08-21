import {
  copunctalPoints,
  rgbToXyzMatrix,
  whitePoint,
  xyzToRgbMatrix,
} from '@/features/screening/constants/confusion-lines'
import type { XyY } from '@/features/screening/types/chromaticity'
import type { DeficiencyType } from '@/shared/constants/deficiency-types'
import { linearToRgb, rgbToLinear } from '@/shared/functions/color-conversion'
import { multiplyMatVec } from '@/shared/functions/matrix'
import type { Rgb, Vec3 } from '@/shared/types/color'

export function rgbToXyY(rgb: Rgb): XyY {
  const [X, Y, Z] = multiplyMatVec(rgbToXyzMatrix, rgbToLinear(rgb))
  const sum = X + Y + Z
  if (sum === 0) return { ...whitePoint, Y: 0 }
  return { x: X / sum, y: Y / sum, Y }
}

export function xyYToLinear(color: XyY): Vec3 {
  const X = (color.x * color.Y) / color.y
  const Z = ((1 - color.x - color.y) * color.Y) / color.y
  return multiplyMatVec(xyzToRgbMatrix, [X, color.Y, Z])
}

export function xyYToRgb(color: XyY): Rgb {
  return linearToRgb(xyYToLinear(color))
}

export function isInGamut(linear: Vec3, tolerance = 1e-6): boolean {
  return linear.every((channel) => channel >= -tolerance && channel <= 1 + tolerance)
}

export function shiftAlongConfusionLine(color: XyY, type: DeficiencyType, distance: number): XyY {
  const copunctal = copunctalPoints[type]
  const dx = color.x - copunctal.x
  const dy = color.y - copunctal.y
  const length = Math.hypot(dx, dy)
  return {
    x: color.x + (dx / length) * distance,
    y: color.y + (dy / length) * distance,
    Y: color.Y,
  }
}

export function withLuminance(color: XyY, factor: number): XyY {
  return { ...color, Y: color.Y * factor }
}

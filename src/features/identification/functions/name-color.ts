import { chromaticColors } from '@/features/identification/constants/color-names'
import {
  achromaticSaturationLimit,
  blackValueLimit,
  valueWeight,
} from '@/features/identification/constants/sampling-config'
import type { ColorIdentification } from '@/features/identification/types/color-identification'
import { cieLightness, hexToRgb, rgbToHex, rgbToHsv } from '@/shared/functions/color-conversion'
import type { Hsv, Rgb, Vec3 } from '@/shared/types/color'

function toCone(hsv: Hsv): Vec3 {
  const radians = (hsv.h * Math.PI) / 180
  const radius = hsv.s * hsv.v
  return [radius * Math.cos(radians), radius * Math.sin(radians), hsv.v * valueWeight]
}

const palette = chromaticColors.map((color) => ({
  name: color.name,
  cone: toCone(rgbToHsv(hexToRgb(color.hex))),
}))

function achromaticName(hsv: Hsv): string | null {
  if (hsv.v < blackValueLimit) return 'Preto'
  if (hsv.s >= achromaticSaturationLimit) return null
  if (hsv.v > 0.9) return 'Branco'
  if (hsv.v > 0.65) return 'Cinza-claro'
  if (hsv.v > 0.35) return 'Cinza'
  return 'Cinza-escuro'
}

function nearestChromaticName(hsv: Hsv): string {
  const point = toCone(hsv)
  let bestName = palette[0]?.name ?? 'Cor'
  let bestDistance = Number.POSITIVE_INFINITY
  for (const entry of palette) {
    const distance = Math.hypot(
      point[0] - entry.cone[0],
      point[1] - entry.cone[1],
      point[2] - entry.cone[2],
    )
    if (distance < bestDistance) {
      bestDistance = distance
      bestName = entry.name
    }
  }
  return bestName
}

function lightnessWord(rgb: Rgb): string {
  const lightness = cieLightness(rgb)
  if (lightness < 45) return 'escuro'
  if (lightness > 72) return 'claro'
  return 'médio'
}

function temperatureWord(hsv: Hsv): string {
  if (hsv.s < achromaticSaturationLimit) return 'tom neutro'
  if (hsv.h < 75 || hsv.h >= 320) return 'tom quente'
  if (hsv.h >= 150 && hsv.h < 285) return 'tom frio'
  return 'tom neutro'
}

export function describeColor(name: string, rgb: Rgb): string {
  if (name === 'Preto' || name === 'Branco') return `${name}, tom neutro`
  return `${name} ${lightnessWord(rgb)}, ${temperatureWord(rgbToHsv(rgb))}`
}

export function nameColor(rgb: Rgb): ColorIdentification {
  const hsv = rgbToHsv(rgb)
  const name = achromaticName(hsv) ?? nearestChromaticName(hsv)
  return { name, description: describeColor(name, rgb), hex: rgbToHex(rgb), rgb }
}

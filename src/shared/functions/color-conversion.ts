import type { Hsv, Rgb, Vec3 } from '@/shared/types/color'

const hexPattern = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function srgbChannelToLinear(channel255: number): number {
  const channel = channel255 / 255
  return channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4)
}

export function linearChannelToSrgb(linear: number): number {
  const value = clamp(linear, 0, 1)
  const channel = value <= 0.0031308 ? value * 12.92 : 1.055 * Math.pow(value, 1 / 2.4) - 0.055
  return channel * 255
}

export function rgbToLinear(rgb: Rgb): Vec3 {
  return [srgbChannelToLinear(rgb.r), srgbChannelToLinear(rgb.g), srgbChannelToLinear(rgb.b)]
}

export function linearToRgb(vector: Vec3): Rgb {
  return {
    r: Math.round(linearChannelToSrgb(vector[0])),
    g: Math.round(linearChannelToSrgb(vector[1])),
    b: Math.round(linearChannelToSrgb(vector[2])),
  }
}

function toHexByte(value: number): string {
  return clamp(Math.round(value), 0, 255).toString(16).padStart(2, '0').toUpperCase()
}

export function rgbToHex(rgb: Rgb): string {
  return `#${toHexByte(rgb.r)}${toHexByte(rgb.g)}${toHexByte(rgb.b)}`
}

export function hexToRgb(hex: string): Rgb {
  const match = hexPattern.exec(hex.trim())
  if (!match?.[1] || !match[2] || !match[3]) {
    throw new Error(`Cor hexadecimal inválida: ${hex}`)
  }
  return { r: parseInt(match[1], 16), g: parseInt(match[2], 16), b: parseInt(match[3], 16) }
}

export function rgbToHsv(rgb: Rgb): Hsv {
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const delta = max - min
  let hue = 0
  if (delta > 0) {
    if (max === r) hue = 60 * (((g - b) / delta) % 6)
    else if (max === g) hue = 60 * ((b - r) / delta + 2)
    else hue = 60 * ((r - g) / delta + 4)
  }
  return { h: hue < 0 ? hue + 360 : hue, s: max === 0 ? 0 : delta / max, v: max }
}

export function relativeLuminance(rgb: Rgb): number {
  const [r, g, b] = rgbToLinear(rgb)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(first: Rgb, second: Rgb): number {
  const firstLuminance = relativeLuminance(first)
  const secondLuminance = relativeLuminance(second)
  const lighter = Math.max(firstLuminance, secondLuminance)
  const darker = Math.min(firstLuminance, secondLuminance)
  return (lighter + 0.05) / (darker + 0.05)
}

export function cieLightness(rgb: Rgb): number {
  const luminance = relativeLuminance(rgb)
  const f = luminance > 216 / 24389 ? Math.cbrt(luminance) : ((24389 / 27) * luminance + 16) / 116
  return 116 * f - 16
}

export function averageRgba(pixels: ArrayLike<number>): Rgb {
  let r = 0
  let g = 0
  let b = 0
  let weight = 0
  for (let index = 0; index + 3 < pixels.length; index += 4) {
    const alpha = (pixels[index + 3] ?? 0) / 255
    r += (pixels[index] ?? 0) * alpha
    g += (pixels[index + 1] ?? 0) * alpha
    b += (pixels[index + 2] ?? 0) * alpha
    weight += alpha
  }
  if (weight === 0) return { r: 0, g: 0, b: 0 }
  return { r: Math.round(r / weight), g: Math.round(g / weight), b: Math.round(b / weight) }
}

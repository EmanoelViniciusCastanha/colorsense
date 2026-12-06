import type { Rgb, Vec3 } from '@/shared/types/color'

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

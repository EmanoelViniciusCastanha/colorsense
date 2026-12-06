import {
  dotGap,
  figureShift,
  dotRadii,
  luminanceFactors,
  packingCellSize,
  placementAttempts,
} from '@/features/screening/constants/generated-plate-config'
import {
  rgbToXyY,
  shiftAlongConfusionLine,
  withLuminance,
  xyYToRgb,
} from '@/features/screening/functions/confusion-lines'
import { glyphsByDigit, isInsideGlyph } from '@/features/screening/functions/digit-glyphs'
import {
  pickRandom,
  seededRandom,
  type RandomSource,
} from '@/features/screening/functions/seeded-random'
import type { XyY } from '@/features/screening/types/chromaticity'
import type {
  GeneratedPlateImage,
  GeneratedPlateSpec,
  PlateDot,
} from '@/features/screening/types/plate'
import { hexToRgb, rgbToHex } from '@/shared/functions/color-conversion'
import type { Point } from '@/shared/types/geometry'

interface PlateColors {
  readonly background: XyY
  readonly figures: readonly XyY[]
}

interface Circle extends Point {
  readonly r: number
}

const largestRadius = dotRadii[dotRadii.length - 1] ?? 0.05

export function plateDigits(spec: GeneratedPlateSpec): string {
  return spec.figures.map((figure) => figure.digit).join('')
}

export function plateColors(spec: GeneratedPlateSpec): PlateColors {
  const background = rgbToXyY(hexToRgb(spec.baseHex))
  return {
    background,
    figures: spec.figures.map((figure) =>
      shiftAlongConfusionLine(background, figure.axis, -figureShift),
    ),
  }
}

const cellKey = (column: number, row: number) => `${column}:${row}`

function packCircles(random: RandomSource): readonly Circle[] {
  const circles: Circle[] = []
  const grid = new Map<string, Circle[]>()
  const reach = Math.ceil((largestRadius * 2) / packingCellSize) + 1
  for (let attempt = 0; attempt < placementAttempts; attempt += 1) {
    const r = pickRandom(random, dotRadii)
    const angle = random() * Math.PI * 2
    const distance = Math.sqrt(random()) * (1 - r)
    const x = Math.cos(angle) * distance
    const y = Math.sin(angle) * distance
    const column = Math.floor(x / packingCellSize)
    const row = Math.floor(y / packingCellSize)
    let collides = false
    for (let dc = -reach; dc <= reach && !collides; dc += 1) {
      for (let dr = -reach; dr <= reach && !collides; dr += 1) {
        const neighbours = grid.get(cellKey(column + dc, row + dr))
        collides =
          neighbours?.some(
            (other) => Math.hypot(other.x - x, other.y - y) < other.r + r + dotGap,
          ) ?? false
      }
    }
    if (collides) continue
    const circle = { x, y, r }
    circles.push(circle)
    const bucket = grid.get(cellKey(column, row))
    if (bucket) bucket.push(circle)
    else grid.set(cellKey(column, row), [circle])
  }
  return circles
}

export function generatePlate(spec: GeneratedPlateSpec): GeneratedPlateImage {
  const random = seededRandom(spec.seed)
  const glyphs = glyphsByDigit(plateDigits(spec))
  const colors = plateColors(spec)
  const dots = packCircles(random).map((circle): PlateDot => {
    const index = glyphs.findIndex((glyph) => isInsideGlyph(circle, glyph))
    const factor = pickRandom(random, luminanceFactors)
    const source = colors.figures[index] ?? colors.background
    const figure = index >= 0 ? index : null
    return { ...circle, figure, fill: rgbToHex(xyYToRgb(withLuminance(source, factor))) }
  })
  return { spec, dots }
}

const plateCache = new Map<string, GeneratedPlateImage>()

export function getGeneratedPlate(spec: GeneratedPlateSpec): GeneratedPlateImage {
  const key = `${plateDigits(spec)}:${spec.baseHex}:${spec.seed}`
  const cached = plateCache.get(key)
  if (cached) return cached
  const plate = generatePlate(spec)
  plateCache.set(key, plate)
  return plate
}

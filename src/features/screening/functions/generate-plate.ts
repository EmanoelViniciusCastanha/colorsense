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

const neighbourReach = Math.ceil((largestRadius * 2 + dotGap) / packingCellSize)
const gridSpan = 2 * Math.ceil(1 / packingCellSize) + 2 * neighbourReach + 1

const cellKey = (column: number, row: number) => column * gridSpan + row

function collidesWithAny(bucket: readonly Circle[] | undefined, candidate: Circle): boolean {
  if (!bucket) return false
  for (const other of bucket) {
    const dx = other.x - candidate.x
    const dy = other.y - candidate.y
    const minDistance = other.r + candidate.r + dotGap
    if (dx * dx + dy * dy < minDistance * minDistance) return true
  }
  return false
}

function packCircles(random: RandomSource): readonly Circle[] {
  const circles: Circle[] = []
  const grid = new Map<number, Circle[]>()
  for (let attempt = 0; attempt < placementAttempts; attempt += 1) {
    const r = pickRandom(random, dotRadii)
    const angle = random() * Math.PI * 2
    const distance = Math.sqrt(random()) * (1 - r)
    const candidate = { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, r }
    const column = Math.floor(candidate.x / packingCellSize)
    const row = Math.floor(candidate.y / packingCellSize)
    let collides = false
    for (let dc = -neighbourReach; dc <= neighbourReach && !collides; dc += 1) {
      for (let dr = -neighbourReach; dr <= neighbourReach && !collides; dr += 1) {
        collides = collidesWithAny(grid.get(cellKey(column + dc, row + dr)), candidate)
      }
    }
    if (collides) continue
    circles.push(candidate)
    const key = cellKey(column, row)
    const bucket = grid.get(key)
    if (bucket) bucket.push(candidate)
    else grid.set(key, [candidate])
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

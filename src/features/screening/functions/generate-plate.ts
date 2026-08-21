import {
  confusionDistance,
  demoFigureHex,
  dotGap,
  dotRadii,
  luminanceFactors,
  packingCellSize,
  placementAttempts,
} from '@/features/screening/constants/plate-specs'
import {
  rgbToXyY,
  shiftAlongConfusionLine,
  withLuminance,
  xyYToRgb,
} from '@/features/screening/functions/confusion-lines'
import { glyphSegments, isInsideGlyph } from '@/features/screening/functions/digit-glyphs'
import {
  pickRandom,
  seededRandom,
  type RandomSource,
} from '@/features/screening/functions/seeded-random'
import type { XyY } from '@/features/screening/types/chromaticity'
import type { Plate, PlateDot, PlateSpec } from '@/features/screening/types/plate'
import { hexToRgb, rgbToHex } from '@/shared/functions/color-conversion'
import type { Point } from '@/shared/types/geometry'

interface PlateColors {
  readonly figure: XyY
  readonly background: XyY
}

interface Circle extends Point {
  readonly r: number
}

const largestRadius = dotRadii[dotRadii.length - 1] ?? 0.05

export function plateColors(spec: PlateSpec): PlateColors {
  const base = rgbToXyY(hexToRgb(spec.baseHex))
  if (spec.kind === 'demo') {
    return { figure: rgbToXyY(hexToRgb(demoFigureHex)), background: base }
  }
  return {
    figure: shiftAlongConfusionLine(base, spec.kind, -confusionDistance),
    background: shiftAlongConfusionLine(base, spec.kind, confusionDistance),
  }
}

const cellKey = (column: number, row: number) => `${column}:${row}`

export function packCircles(random: RandomSource): readonly Circle[] {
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

export function generatePlate(spec: PlateSpec): Plate {
  const random = seededRandom(spec.seed)
  const glyph = glyphSegments(spec.answer)
  const colors = plateColors(spec)
  const dots = packCircles(random).map((circle): PlateDot => {
    const figure = isInsideGlyph(circle, glyph)
    const factor = pickRandom(random, luminanceFactors)
    const source = figure ? colors.figure : colors.background
    return { ...circle, figure, fill: rgbToHex(xyYToRgb(withLuminance(source, factor))) }
  })
  return { spec, dots }
}

const plateCache = new Map<string, Plate>()

export function getPlate(spec: PlateSpec): Plate {
  const cached = plateCache.get(spec.id)
  if (cached) return cached
  const plate = generatePlate(spec)
  plateCache.set(spec.id, plate)
  return plate
}

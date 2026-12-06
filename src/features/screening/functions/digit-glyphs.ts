import {
  digitGap,
  digitHeight,
  digitSegments,
  digitWidth,
  segments,
  strokeHalfWidth,
  type Segment,
} from '@/features/screening/constants/digit-segments'
import type { Point } from '@/shared/types/geometry'

function distanceToSegment(point: Point, [start, end]: Segment): number {
  const dx = end.x - start.x
  const dy = end.y - start.y
  const lengthSquared = dx * dx + dy * dy
  const projection =
    lengthSquared === 0
      ? 0
      : Math.max(
          0,
          Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared),
        )
  return Math.hypot(point.x - (start.x + projection * dx), point.y - (start.y + projection * dy))
}

export function glyphsByDigit(answer: string): readonly (readonly Segment[])[] {
  const digits = answer.split('')
  const totalWidth = digits.length * digitWidth + (digits.length - 1) * digitGap
  const left = -totalWidth / 2
  const top = -digitHeight / 2
  return digits.map((digit, index) => {
    const names = digitSegments[digit]
    if (!names) throw new Error(`Dígito inválido: ${digit}`)
    const offsetX = left + index * (digitWidth + digitGap)
    return names.map((name): Segment => {
      const [start, end] = segments[name]
      return [
        { x: offsetX + start.x * digitWidth, y: top + start.y * digitHeight },
        { x: offsetX + end.x * digitWidth, y: top + end.y * digitHeight },
      ]
    })
  })
}

export function isInsideGlyph(point: Point, glyph: readonly Segment[]): boolean {
  return glyph.some((segment) => distanceToSegment(point, segment) <= strokeHalfWidth)
}

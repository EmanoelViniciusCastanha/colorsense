import type { Point } from '@/shared/types/geometry'

export type Segment = readonly [Point, Point]

export type SegmentName = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g'

export const segments: Record<SegmentName, Segment> = {
  a: [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  ],
  b: [
    { x: 1, y: 0 },
    { x: 1, y: 0.5 },
  ],
  c: [
    { x: 1, y: 0.5 },
    { x: 1, y: 1 },
  ],
  d: [
    { x: 0, y: 1 },
    { x: 1, y: 1 },
  ],
  e: [
    { x: 0, y: 0.5 },
    { x: 0, y: 1 },
  ],
  f: [
    { x: 0, y: 0 },
    { x: 0, y: 0.5 },
  ],
  g: [
    { x: 0, y: 0.5 },
    { x: 1, y: 0.5 },
  ],
}

export const digitSegments: Record<string, readonly SegmentName[]> = {
  '0': ['a', 'b', 'c', 'd', 'e', 'f'],
  '1': ['b', 'c'],
  '2': ['a', 'b', 'g', 'e', 'd'],
  '3': ['a', 'b', 'g', 'c', 'd'],
  '4': ['f', 'g', 'b', 'c'],
  '5': ['a', 'f', 'g', 'c', 'd'],
  '6': ['a', 'f', 'g', 'e', 'd', 'c'],
  '7': ['a', 'b', 'c'],
  '8': ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
  '9': ['a', 'b', 'c', 'd', 'f', 'g'],
}

export const digitHeight = 0.95

export const digitWidth = 0.5

export const digitGap = 0.26

export const strokeHalfWidth = 0.085

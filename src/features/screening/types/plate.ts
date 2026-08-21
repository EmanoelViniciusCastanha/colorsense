import type { Point } from '@/shared/types/geometry'

export type PlateKind = 'demo' | 'protan' | 'deutan'

export interface PlateSpec {
  readonly id: string
  readonly answer: string
  readonly kind: PlateKind
  readonly seed: number
  readonly baseHex: string
}

export interface PlateDot extends Point {
  readonly r: number
  readonly fill: string
  readonly figure: boolean
}

export interface Plate {
  readonly spec: PlateSpec
  readonly dots: readonly PlateDot[]
}

export interface PlateAnswer {
  readonly plateId: string
  readonly value: string | null
}

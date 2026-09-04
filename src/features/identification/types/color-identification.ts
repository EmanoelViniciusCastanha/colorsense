import type { Rgb } from '@/shared/types/color'

export interface ColorIdentification {
  readonly name: string
  readonly description: string
  readonly hex: string
  readonly rgb: Rgb
}

export type Direction = 'up' | 'down' | 'left' | 'right'

export interface GridCell {
  readonly column: number
  readonly row: number
}

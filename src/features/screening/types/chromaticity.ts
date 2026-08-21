export interface Chromaticity {
  readonly x: number
  readonly y: number
}

export interface XyY extends Chromaticity {
  readonly Y: number
}

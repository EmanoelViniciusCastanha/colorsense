export interface Rgb {
  readonly r: number
  readonly g: number
  readonly b: number
}

export interface Hsv {
  readonly h: number
  readonly s: number
  readonly v: number
}

export type Vec3 = readonly [number, number, number]

export type Mat3 = readonly [Vec3, Vec3, Vec3]

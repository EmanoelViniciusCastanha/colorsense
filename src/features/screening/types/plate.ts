import type { ImageSourcePropType } from 'react-native'

import type { DeficiencyType } from '@/shared/constants/deficiency-types'
import type { Point } from '@/shared/types/geometry'

export type PlateRole = 'control' | 'test'

export type PlateGroup =
  'controle' | 'transformacao' | 'desaparecimento' | 'classificacao' | 'algarismo_oculto'

export interface PlateFigure {
  readonly digit: string
  readonly axis: DeficiencyType
}

export interface GeneratedPlateSpec {
  readonly figures: readonly PlateFigure[]
  readonly seed: number
  readonly baseHex: string
}

interface BasePlate {
  readonly id: string
  readonly name: string
  readonly role: PlateRole
  readonly group: PlateGroup
  readonly expected: string | null
}

export interface IshiharaPlate extends BasePlate {
  readonly source: 'ishihara'
  readonly ishiharaNumber: number
  readonly image: ImageSourcePropType
}

export interface GeneratedPlate extends BasePlate {
  readonly source: 'generated'
  readonly spec: GeneratedPlateSpec
}

export type ScreeningPlate = IshiharaPlate | GeneratedPlate

export interface PlateDot extends Point {
  readonly r: number
  readonly fill: string
  readonly figure: number | null
}

export interface GeneratedPlateImage {
  readonly spec: GeneratedPlateSpec
  readonly dots: readonly PlateDot[]
}

export interface PlateAnswer {
  readonly plateId: string
  readonly value: string | null
}

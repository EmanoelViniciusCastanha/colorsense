import type { DeficiencyType } from '@/shared/constants/deficiency-types'

export interface CorrectionProfile {
  readonly type: DeficiencyType
  readonly severity: number
  readonly intensity: number
}

export type SkiaColorMatrix = readonly number[]

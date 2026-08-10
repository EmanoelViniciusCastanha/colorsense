import type { DeficiencyType } from '@/shared/constants/deficiency-types'

export interface MedicalReport {
  readonly uri: string
  readonly name: string
}

export interface Profile {
  readonly type: DeficiencyType
  readonly severity: number
  readonly report: MedicalReport | null
  readonly correctionActive: boolean
  readonly correctionIntensity: number
  readonly updatedAt: string
}

export interface ProfileInput {
  readonly type: DeficiencyType
  readonly severity: number
  readonly report: MedicalReport | null
}

export interface CorrectionSettings {
  readonly active: boolean
  readonly intensity: number
}

export interface NewReportFile {
  readonly kind: 'new'
  readonly uri: string
  readonly name: string
  readonly extension: string
}

export type ReportDraft =
  | { readonly kind: 'none' }
  | { readonly kind: 'existing'; readonly report: MedicalReport }
  | NewReportFile

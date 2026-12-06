import type { DeficiencyType } from '@/shared/constants/deficiency-types'

export type ScreeningOutcome = 'sem_sinais' | 'alterado' | 'inconclusivo'

export type SavedScreeningOutcome = Exclude<ScreeningOutcome, 'inconclusivo'>

export type ScreeningSuggestion = DeficiencyType | 'vermelho_verde'

export interface TypeEvidence {
  readonly redGreen: number
  readonly protan: number
  readonly deutan: number
  readonly tritan: number
}

export interface PlateFinding {
  readonly position: number
  readonly plateName: string
  readonly expected: string | null
  readonly answer: string | null
  readonly missing: readonly string[]
  readonly points: ScreeningSuggestion | null
  readonly weight: number
}

export interface ScreeningScore {
  readonly total: number
  readonly readAsNormal: number
  readonly discrepancies: number
  readonly controlPassed: boolean
  readonly outcome: ScreeningOutcome
  readonly evidence: TypeEvidence
  readonly suggestion: ScreeningSuggestion | null
  readonly findings: readonly PlateFinding[]
}

export interface LastScreening {
  readonly date: string
  readonly outcome: SavedScreeningOutcome
  readonly readAsNormal: number
  readonly total: number
  readonly suggestion: ScreeningSuggestion | null
  readonly evidence: TypeEvidence
  readonly findings: readonly PlateFinding[]
}

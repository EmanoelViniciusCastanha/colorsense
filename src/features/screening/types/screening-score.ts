export type ScreeningOutcome = 'provavel_deficiencia' | 'provavel_normal'

export type SuggestedType = 'protan' | 'deutan'

export interface ScreeningScore {
  readonly correct: number
  readonly total: number
  readonly redGreenErrors: number
  readonly redGreenTotal: number
  readonly protanErrors: number
  readonly deutanErrors: number
  readonly controlPassed: boolean
  readonly outcome: ScreeningOutcome
  readonly suggestedType: SuggestedType | null
}

import type { ScreeningOutcome } from '@/features/screening/types/screening-score'
import type { DeficiencyType } from '@/shared/constants/deficiency-types'

export interface TestResult {
  readonly id: number
  readonly date: string
  readonly correct: number
  readonly total: number
  readonly outcome: ScreeningOutcome
  readonly suggestedType: DeficiencyType | null
  readonly createdAt: string
}

export type NewTestResult = Omit<TestResult, 'id' | 'createdAt' | 'date'>

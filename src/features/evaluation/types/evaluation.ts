import type { SusAnswers } from '@/features/evaluation/schemas/sus-answers-schema'

export interface Evaluation {
  readonly id: number
  readonly nickname: string | null
  readonly hasColorBlindness: boolean | null
  readonly answers: SusAnswers
  readonly score: number
  readonly createdAt: string
}

export interface NewEvaluation {
  readonly nickname: string | null
  readonly hasColorBlindness: boolean | null
  readonly answers: SusAnswers
}

export interface SusGrade {
  readonly adjective: string
  readonly aboveAverage: boolean
}

import { susAverageScore, susItemCount } from '@/features/evaluation/constants/sus-statements'
import type { SusAnswers } from '@/features/evaluation/schemas/sus-answers-schema'
import type { SusGrade } from '@/features/evaluation/types/evaluation'

export function scoreSus(answers: SusAnswers): number {
  if (answers.length !== susItemCount) {
    throw new Error(`O SUS exige ${susItemCount} respostas; recebidas ${answers.length}.`)
  }
  const sum = answers.reduce<number>(
    (total, answer, index) => total + (index % 2 === 0 ? answer - 1 : 5 - answer),
    0,
  )
  return sum * 2.5
}

export function gradeSus(score: number): SusGrade {
  const aboveAverage = score >= susAverageScore
  if (score >= 85) return { adjective: 'Excelente', aboveAverage }
  if (score >= 71) return { adjective: 'Bom', aboveAverage }
  if (score >= 51) return { adjective: 'Razoável', aboveAverage }
  if (score >= 36) return { adjective: 'Fraco', aboveAverage }
  return { adjective: 'Ruim', aboveAverage }
}

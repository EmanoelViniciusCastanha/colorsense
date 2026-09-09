import { scoreSus } from '@/features/evaluation/functions/score-sus'
import { evaluationRowSchema } from '@/features/evaluation/schemas/evaluation-row-schema'
import type { Evaluation, NewEvaluation } from '@/features/evaluation/types/evaluation'
import { databaseClient } from '@/lib/database/database-client'

const toSqlBoolean = (value: boolean | null) => (value === null ? null : value ? 1 : 0)

export const evaluationService = {
  async create(evaluation: NewEvaluation, now: Date = new Date()): Promise<Evaluation> {
    const score = scoreSus(evaluation.answers)
    const trimmed = evaluation.nickname?.trim() ?? ''
    const nickname = trimmed.length > 0 ? trimmed : null
    const createdAt = now.toISOString()
    const { lastInsertRowId } = await databaseClient
      .get()
      .runAsync(
        'INSERT INTO eval_result (participante_apelido, tem_daltonismo, respostas_sus, pontuacao_sus, created_at) VALUES (?, ?, ?, ?, ?)',
        [
          nickname,
          toSqlBoolean(evaluation.hasColorBlindness),
          JSON.stringify(evaluation.answers),
          score,
          createdAt,
        ],
      )
    return {
      id: lastInsertRowId,
      nickname,
      hasColorBlindness: evaluation.hasColorBlindness,
      answers: evaluation.answers,
      score,
      createdAt,
    }
  },

  async list(): Promise<Evaluation[]> {
    const rows = await databaseClient
      .get()
      .getAllAsync(
        'SELECT id, participante_apelido, tem_daltonismo, respostas_sus, pontuacao_sus, created_at FROM eval_result ORDER BY created_at ASC, id ASC',
        [],
      )
    return rows.flatMap((row) => {
      const parsed = evaluationRowSchema.safeParse(row)
      return parsed.success ? [parsed.data] : []
    })
  },
}

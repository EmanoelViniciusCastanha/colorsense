import { z } from 'zod'

import { susAnswersSchema } from '@/features/evaluation/schemas/sus-answers-schema'
import type { Evaluation } from '@/features/evaluation/types/evaluation'

const jsonAnswersSchema = z.string().transform((value, context) => {
  try {
    const parsed: unknown = JSON.parse(value)
    return parsed
  } catch {
    context.addIssue({ code: 'custom', message: 'respostas_sus não é JSON válido.' })
    return z.NEVER
  }
})

export const evaluationRowSchema = z
  .object({
    id: z.number().int(),
    participante_apelido: z.string().nullable(),
    tem_daltonismo: z.union([z.literal(0), z.literal(1)]).nullable(),
    respostas_sus: jsonAnswersSchema.pipe(susAnswersSchema),
    pontuacao_sus: z.number().min(0).max(100),
    created_at: z.string(),
  })
  .transform((row): Evaluation => ({
    id: row.id,
    nickname: row.participante_apelido,
    hasColorBlindness: row.tem_daltonismo === null ? null : row.tem_daltonismo === 1,
    answers: row.respostas_sus,
    score: row.pontuacao_sus,
    createdAt: row.created_at,
  }))

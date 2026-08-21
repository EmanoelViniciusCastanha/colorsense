import { z } from 'zod'

import type { TestResult } from '@/features/screening/types/test-result'
import { deficiencyTypes } from '@/shared/constants/deficiency-types'

export const screeningOutcomes = ['provavel_deficiencia', 'provavel_normal'] as const

export const testResultRowSchema = z
  .object({
    id: z.number().int(),
    data: z.string(),
    acertos: z.number().int().nonnegative(),
    total: z.number().int().positive(),
    resultado: z.enum(screeningOutcomes),
    tipo_sugerido: z.enum(deficiencyTypes).nullable(),
    created_at: z.string(),
  })
  .transform((row): TestResult => ({
    id: row.id,
    date: row.data,
    correct: row.acertos,
    total: row.total,
    outcome: row.resultado,
    suggestedType: row.tipo_sugerido,
    createdAt: row.created_at,
  }))

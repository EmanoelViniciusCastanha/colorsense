import { z } from 'zod'

import { susItemCount } from '@/features/evaluation/constants/sus-statements'
import { likertValueSchema } from '@/features/evaluation/schemas/sus-answers-schema'

export const colorBlindnessAnswers = ['sim', 'nao', 'nao_sei'] as const

export const evaluationFormSchema = z.object({
  nickname: z.string().trim().max(40, 'use no máximo 40 caracteres.'),
  colorBlindness: z
    .enum(colorBlindnessAnswers, { message: 'responda se você tem daltonismo.' })
    .nullable(),
  answers: z.array(likertValueSchema.nullable()).length(susItemCount),
})

export const evaluationSubmitSchema = z.object({
  nickname: z.string().trim().max(40),
  colorBlindness: z.enum(colorBlindnessAnswers),
  answers: z.array(likertValueSchema).length(susItemCount),
})

export type EvaluationFormValues = z.infer<typeof evaluationFormSchema>

export type EvaluationSubmitValues = z.infer<typeof evaluationSubmitSchema>

import { z } from 'zod'

import { susItemCount } from '@/features/evaluation/constants/sus-statements'

export const likertValueSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
])

export const susAnswersSchema = z.array(likertValueSchema).length(susItemCount)

export type LikertValue = z.infer<typeof likertValueSchema>

export type SusAnswers = z.infer<typeof susAnswersSchema>

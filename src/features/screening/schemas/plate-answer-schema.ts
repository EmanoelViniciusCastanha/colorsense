import { z } from 'zod'

export const plateAnswerSchema = z.object({
  answer: z
    .string()
    .trim()
    .regex(/^\d{1,2}$/, 'digite um número de 1 ou 2 dígitos.'),
})

export type PlateAnswerFormValues = z.infer<typeof plateAnswerSchema>

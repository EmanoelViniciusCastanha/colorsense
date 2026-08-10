import { z } from 'zod'

import { deficiencyTypes } from '@/shared/constants/deficiency-types'

const reportDraftSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('none') }),
  z.object({
    kind: z.literal('existing'),
    report: z.object({ uri: z.string(), name: z.string() }),
  }),
  z.object({
    kind: z.literal('new'),
    uri: z.string(),
    name: z.string(),
    extension: z.string(),
  }),
])

export const profileFormSchema = z.object({
  type: z.enum(deficiencyTypes, { message: 'escolha um tipo de daltonismo.' }).nullable(),
  severityStep: z.number().int().min(0).max(3),
  report: reportDraftSchema,
})

export const profileSubmitSchema = profileFormSchema.extend({
  type: z.enum(deficiencyTypes, { message: 'escolha um tipo de daltonismo.' }),
})

export type ProfileFormValues = z.infer<typeof profileFormSchema>

export type ProfileSubmitValues = z.infer<typeof profileSubmitSchema>

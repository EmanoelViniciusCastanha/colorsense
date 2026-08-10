import { z } from 'zod'

import type { Profile } from '@/features/profile/types/profile'
import { deficiencyTypes } from '@/shared/constants/deficiency-types'

export const profileRowSchema = z
  .object({
    tipo: z.enum(deficiencyTypes),
    grau: z.number().min(0).max(1),
    laudo_uri: z.string().nullable(),
    laudo_nome: z.string().nullable(),
    correcao_ativa: z.union([z.literal(0), z.literal(1)]),
    intensidade: z.number().min(0).max(1),
    atualizado_em: z.string(),
  })
  .transform((row): Profile => ({
    type: row.tipo,
    severity: row.grau,
    report: row.laudo_uri ? { uri: row.laudo_uri, name: row.laudo_nome ?? 'laudo' } : null,
    correctionActive: row.correcao_ativa === 1,
    correctionIntensity: row.intensidade,
    updatedAt: row.atualizado_em,
  }))

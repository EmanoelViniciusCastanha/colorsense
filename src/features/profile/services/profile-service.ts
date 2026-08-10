import { defaultIntensity } from '@/features/profile/constants/profile-defaults'
import { profileRowSchema } from '@/features/profile/schemas/profile-row-schema'
import type { CorrectionSettings, Profile, ProfileInput } from '@/features/profile/types/profile'
import { databaseClient } from '@/lib/database/database-client'
import { clamp } from '@/shared/functions/color-conversion'

const selectProfile =
  'SELECT tipo, grau, laudo_uri, laudo_nome, correcao_ativa, intensidade, atualizado_em FROM profile WHERE id = 1'

export const profileService = {
  async getProfile(): Promise<Profile | null> {
    const row = await databaseClient.get().getFirstAsync(selectProfile, [])
    return row ? profileRowSchema.parse(row) : null
  },

  async saveProfile(input: ProfileInput, now: Date = new Date()): Promise<Profile> {
    await databaseClient.get().runAsync(
      `INSERT INTO profile (id, tipo, grau, laudo_uri, laudo_nome, correcao_ativa, intensidade, atualizado_em)
       VALUES (1, ?, ?, ?, ?, 0, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         tipo = excluded.tipo,
         grau = excluded.grau,
         laudo_uri = excluded.laudo_uri,
         laudo_nome = excluded.laudo_nome,
         atualizado_em = excluded.atualizado_em`,
      [
        input.type,
        clamp(input.severity, 0, 1),
        input.report?.uri ?? null,
        input.report?.name ?? null,
        defaultIntensity,
        now.toISOString(),
      ],
    )
    const saved = await profileService.getProfile()
    if (!saved) throw new Error('Falha ao salvar o perfil.')
    return saved
  },

  async updateCorrection(settings: CorrectionSettings): Promise<void> {
    await databaseClient
      .get()
      .runAsync('UPDATE profile SET correcao_ativa = ?, intensidade = ? WHERE id = 1', [
        settings.active ? 1 : 0,
        clamp(settings.intensity, 0, 1),
      ])
  },

  async deleteProfile(): Promise<void> {
    await databaseClient.get().runAsync('DELETE FROM profile WHERE id = 1', [])
  },
}

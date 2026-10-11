import { profileService } from '@/features/profile/services/profile-service'
import { databaseClient } from '@/lib/database/database-client'
import { migrate, migrations } from '@/lib/database/migrations'
import { connectTestDatabase } from '@/test/connect-test-database'

describe('perfil no SQLite', () => {
  beforeEach(async () => {
    await connectTestDatabase()
  })

  it('começa sem perfil', async () => {
    expect(await profileService.getProfile()).toBeNull()
  })

  it('grava e lê o perfil com todos os campos, com a correção ligada na criação', async () => {
    const now = new Date('2026-10-13T12:00:00.000Z')
    const report = { uri: 'file:///laudos/laudo.pdf', name: 'laudo-oftalmologia.pdf' }
    await profileService.saveProfile({ type: 'deutan', severity: 0.5, report }, now)
    expect(await profileService.getProfile()).toEqual({
      type: 'deutan',
      severity: 0.5,
      report,
      correctionActive: true,
      correctionIntensity: 0.7,
      updatedAt: now.toISOString(),
    })
  })

  it('não religa a correção ao editar um perfil com a correção desligada', async () => {
    await profileService.saveProfile({ type: 'deutan', severity: 0.5, report: null })
    await profileService.updateCorrection({ active: false, intensity: 0.7 })
    await profileService.saveProfile({ type: 'deutan', severity: 0.75, report: null })
    expect((await profileService.getProfile())?.correctionActive).toBe(false)
  })

  it('atualiza o perfil existente sem perder a configuração de correção', async () => {
    await profileService.saveProfile({ type: 'deutan', severity: 0.5, report: null })
    await profileService.updateCorrection({ active: true, intensity: 0.4 })
    await profileService.saveProfile({ type: 'protan', severity: 1, report: null })
    expect(await profileService.getProfile()).toMatchObject({
      type: 'protan',
      severity: 1,
      correctionActive: true,
      correctionIntensity: 0.4,
    })
  })

  it('limita grau e intensidade ao intervalo 0..1', async () => {
    await profileService.saveProfile({ type: 'tritan', severity: 3, report: null })
    await profileService.updateCorrection({ active: true, intensity: -2 })
    expect(await profileService.getProfile()).toMatchObject({ severity: 1, correctionIntensity: 0 })
  })

  it('remove o laudo e o perfil', async () => {
    await profileService.saveProfile({
      type: 'deutan',
      severity: 0.5,
      report: { uri: 'file:///x.jpg', name: 'x.jpg' },
    })
    await profileService.saveProfile({ type: 'deutan', severity: 0.5, report: null })
    expect((await profileService.getProfile())?.report).toBeNull()
    await profileService.deleteProfile()
    expect(await profileService.getProfile()).toBeNull()
  })

  it('o banco recusa tipo inválido (restrição CHECK)', async () => {
    await expect(
      databaseClient
        .get()
        .runAsync(
          "INSERT INTO profile (id, tipo, grau, atualizado_em) VALUES (1, 'x', 0.5, 'agora')",
          [],
        ),
    ).rejects.toThrow('CHECK constraint failed')
  })

  it('as migrações são idempotentes e registram a versão', async () => {
    const database = databaseClient.get()
    await migrate(database)
    const row = await database.getFirstAsync('PRAGMA user_version', [])
    expect(row?.user_version).toBe(migrations.length)
  })
})

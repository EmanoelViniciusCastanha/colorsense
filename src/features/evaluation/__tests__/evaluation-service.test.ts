import {
  buildExportPayload,
  evaluationsToCsv,
  meanScore,
} from '@/features/evaluation/functions/export-results'
import { evaluationService } from '@/features/evaluation/services/evaluation-service'
import { testResultService } from '@/features/screening/services/test-result-service'
import { connectTestDatabase } from '@/test/connect-test-database'

describe('avaliação SUS e triagem no SQLite', () => {
  beforeEach(async () => {
    await connectTestDatabase()
  })

  it('grava a avaliação com a pontuação calculada', async () => {
    const saved = await evaluationService.create(
      { nickname: '  P01 ', hasColorBlindness: true, answers: [4, 2, 4, 1, 4, 2, 5, 2, 4, 2] },
      new Date('2026-11-01T10:00:00.000Z'),
    )
    expect(saved.score).toBe(80)
    expect(saved.nickname).toBe('P01')
    expect(await evaluationService.list()).toEqual([saved])
  })

  it('aceita participante sem apelido que não sabe se tem daltonismo', async () => {
    await evaluationService.create({
      nickname: '',
      hasColorBlindness: null,
      answers: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
    })
    const [listed] = await evaluationService.list()
    expect(listed?.nickname).toBeNull()
    expect(listed?.hasColorBlindness).toBeNull()
  })

  it('exporta CSV e JSON para análise', async () => {
    await evaluationService.create(
      {
        nickname: 'Ana, "A"',
        hasColorBlindness: false,
        answers: [5, 1, 5, 1, 5, 1, 5, 1, 5, 1],
      },
      new Date('2026-11-01T10:00:00.000Z'),
    )
    await evaluationService.create({
      nickname: null,
      hasColorBlindness: true,
      answers: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
    })
    const evaluations = await evaluationService.list()
    const lines = evaluationsToCsv(evaluations).trim().split('\n')
    expect(lines[0]).toBe(
      'id,data_hora,apelido,tem_daltonismo,q1,q2,q3,q4,q5,q6,q7,q8,q9,q10,pontuacao_sus',
    )
    expect(lines[1]).toBe('1,2026-11-01T10:00:00.000Z,"Ana, ""A""",nao,5,1,5,1,5,1,5,1,5,1,100')
    expect(meanScore(evaluations)).toBe(75)
    const payload = buildExportPayload(evaluations, [], new Date('2026-11-02T00:00:00.000Z'))
    expect(payload.summary).toEqual({ participants: 2, meanSus: 75 })
  })

  it('grava e lê o resultado da triagem', async () => {
    await testResultService.create(
      { correct: 5, total: 9, outcome: 'provavel_deficiencia', suggestedType: 'deutan' },
      new Date('2026-11-03T08:00:00.000Z'),
    )
    expect(await testResultService.latest()).toEqual({
      id: 1,
      date: '2026-11-03',
      correct: 5,
      total: 9,
      outcome: 'provavel_deficiencia',
      suggestedType: 'deutan',
      createdAt: '2026-11-03T08:00:00.000Z',
    })
  })
})

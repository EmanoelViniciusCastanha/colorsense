import { screeningPlates } from '@/features/screening/constants/screening-plates'
import {
  choiceReason,
  explainFinding,
} from '@/features/screening/functions/describe-screening-result'
import {
  normalizeAnswer,
  plateEvidence,
  readsAsNormal,
  scoreScreening,
  suggestType,
} from '@/features/screening/functions/score-screening'
import type { PlateAnswer, ScreeningPlate } from '@/features/screening/types/plate'

const answersWith = (overrides: Readonly<Record<string, string | null>> = {}): PlateAnswer[] =>
  screeningPlates.map((plate) => ({
    plateId: plate.id,
    value: plate.id in overrides ? (overrides[plate.id] ?? null) : plate.expected,
  }))

const plateById = (id: string): ScreeningPlate => {
  const plate = screeningPlates.find((candidate) => candidate.id === id)
  if (!plate) throw new Error(`placa ${id} não encontrada`)
  return plate
}

const noEvidence = { redGreen: 0, protan: 0, deutan: 0, tritan: 0 }

describe('resultado da triagem', () => {
  it('usa nove placas: uma de controle e oito de teste', () => {
    expect(screeningPlates.map((plate) => [plate.id, plate.role, plate.expected])).toEqual([
      ['ishihara-1', 'control', '12'],
      ['ishihara-9', 'test', '74'],
      ['propria-protan', 'test', '5'],
      ['ishihara-11', 'test', '6'],
      ['propria-tritan-1', 'test', '3'],
      ['propria-deutan', 'test', '7'],
      ['propria-classificacao', 'test', '42'],
      ['propria-tritan-2', 'test', '9'],
      ['ishihara-19', 'test', null],
    ])
  })

  it('todas as leituras esperadas: sem sinais e sem tipo sugerido', () => {
    expect(scoreScreening(screeningPlates, answersWith())).toEqual({
      total: 8,
      readAsNormal: 8,
      discrepancies: 0,
      controlPassed: true,
      outcome: 'sem_sinais',
      evidence: noEvidence,
      suggestion: null,
      findings: [],
    })
  })

  it('uma única leitura diferente já basta para o resultado alterado', () => {
    const score = scoreScreening(screeningPlates, answersWith({ 'ishihara-9': '21' }))
    expect(score.outcome).toBe('alterado')
    expect(score.discrepancies).toBe(1)
    expect(score.readAsNormal).toBe(7)
    expect(score.suggestion).toBe('vermelho_verde')
  })

  it('padrão protan: não vê a placa protan nem o algarismo protan da classificação', () => {
    const score = scoreScreening(
      screeningPlates,
      answersWith({ 'ishihara-9': '21', 'propria-protan': null, 'propria-classificacao': '2' }),
    )
    expect(score.evidence).toEqual({ redGreen: 1, protan: 3, deutan: 0, tritan: 0 })
    expect(score.suggestion).toBe('protan')
  })

  it('padrão deutan: não vê a placa deutan nem o algarismo deutan da classificação', () => {
    const score = scoreScreening(
      screeningPlates,
      answersWith({ 'ishihara-11': null, 'propria-deutan': null, 'propria-classificacao': '4' }),
    )
    expect(score.evidence).toEqual({ redGreen: 1, protan: 0, deutan: 3, tritan: 0 })
    expect(score.suggestion).toBe('deutan')
  })

  it('padrão tritan: só as placas azul-amarelo foram lidas de outra forma', () => {
    const score = scoreScreening(
      screeningPlates,
      answersWith({ 'propria-tritan-1': null, 'propria-tritan-2': null }),
    )
    expect(score.outcome).toBe('alterado')
    expect(score.suggestion).toBe('tritan')
  })

  it('sinais vermelho-verde têm prioridade sobre sinais tritan', () => {
    expect(suggestType({ redGreen: 0, protan: 0, deutan: 1, tritan: 2 })).toBe('deutan')
    expect(suggestType({ redGreen: 1, protan: 1, deutan: 1, tritan: 0 })).toBe('vermelho_verde')
    expect(suggestType(noEvidence)).toBeNull()
  })

  it('classificação sem nenhum algarismo não separa os tipos', () => {
    const plate = plateById('propria-classificacao')
    expect(plateEvidence(plate, null)).toEqual({ ...noEvidence, protan: 1, deutan: 1 })
    expect(plateEvidence(plate, '42')).toEqual(noEvidence)
  })

  it('placa de controle lida errado: inconclusivo e sem tipo, mesmo com as outras certas', () => {
    const score = scoreScreening(screeningPlates, answersWith({ 'ishihara-1': '17' }))
    expect(score.controlPassed).toBe(false)
    expect(score.outcome).toBe('inconclusivo')
    expect(score.suggestion).toBeNull()
    const noNumber = scoreScreening(screeningPlates, answersWith({ 'ishihara-1': null }))
    expect(noNumber.outcome).toBe('inconclusivo')
  })

  it('placa de algarismo oculto: "não vejo número" é a leitura esperada', () => {
    const hidden = plateById('ishihara-19')
    expect(readsAsNormal(hidden, null)).toBe(true)
    expect(readsAsNormal(hidden, '')).toBe(true)
    expect(readsAsNormal(hidden, '2')).toBe(false)
    const score = scoreScreening(screeningPlates, answersWith({ 'ishihara-19': '2' }))
    expect(score.outcome).toBe('alterado')
  })

  it('placa sem resposta conta como leitura diferente', () => {
    const answers = answersWith().filter((answer) => answer.plateId !== 'propria-deutan')
    const score = scoreScreening(screeningPlates, answers)
    expect(score.discrepancies).toBe(1)
    expect(score.suggestion).toBe('deutan')
  })

  it('normaliza a resposta digitada antes de comparar', () => {
    expect(normalizeAnswer(' 07 ')).toBe('7')
    expect(normalizeAnswer('4 2')).toBe('42')
    expect(normalizeAnswer('')).toBeNull()
    expect(normalizeAnswer(null)).toBeNull()
    expect(readsAsNormal(plateById('ishihara-11'), '06')).toBe(true)
    expect(readsAsNormal(plateById('ishihara-9'), '7 4')).toBe(true)
    expect(readsAsNormal(plateById('ishihara-9'), '71')).toBe(false)
  })

  it('explica, placa por placa, por que o tipo foi escolhido', () => {
    const score = scoreScreening(
      screeningPlates,
      answersWith({ 'ishihara-9': '21', 'propria-protan': null, 'propria-classificacao': '2' }),
    )
    expect(score.findings.map((finding) => finding.position)).toEqual([2, 3, 7])
    expect(score.findings.map(explainFinding)).toEqual([
      'Placa 2 (Ishihara nº 9): você leu 21 em vez de 74. Aponta dificuldade com vermelho e verde, sem separar o tipo.',
      'Placa 3 (Placa própria protan): o 5 não apareceu para você. Essa placa foi feita para o número sumir para quem tem o tipo protan.',
      'Placa 7 (Placa própria de classificação): você viu só o 2. O 4 é o algarismo que some para o tipo protan, e por separar os tipos essa placa conta em dobro.',
    ])
    expect(choiceReason('protan', score.evidence)).toBe(
      'Somando as placas, o tipo protan ficou com 3 pontos e o deutan com 0 pontos. Por isso o app escolheu a protanomalia.',
    )
  })

  it('explica a placa de algarismo oculto e o empate entre protan e deutan', () => {
    const score = scoreScreening(screeningPlates, answersWith({ 'ishihara-19': '2' }))
    const [finding] = score.findings
    if (!finding) throw new Error('sem leitura diferente')
    expect(explainFinding(finding)).toContain('nesta placa quem tem visão típica não vê número')
    expect(choiceReason('vermelho_verde', score.evidence)).toContain('o tipo mais frequente')
  })

  it('sem leitura diferente, não há explicação a mostrar', () => {
    expect(scoreScreening(screeningPlates, answersWith()).findings).toEqual([])
    expect(scoreScreening(screeningPlates, answersWith({ 'ishihara-1': '17' })).findings).toEqual(
      [],
    )
  })
})

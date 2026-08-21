import { plateSpecs, redGreenErrorThreshold } from '@/features/screening/constants/plate-specs'
import { normalizeAnswer, scoreScreening } from '@/features/screening/functions/score-screening'
import type { PlateAnswer } from '@/features/screening/types/plate'

const answersWith = (overrides: ReadonlyMap<string, string | null>): PlateAnswer[] =>
  plateSpecs.map((spec) => ({
    plateId: spec.id,
    value: overrides.has(spec.id) ? (overrides.get(spec.id) ?? null) : spec.answer,
  }))

describe('pontuação da triagem (acertos -> resultado)', () => {
  it('todas certas: provável visão típica', () => {
    const score = scoreScreening(plateSpecs, answersWith(new Map()))
    expect(score.correct).toBe(plateSpecs.length)
    expect(score.outcome).toBe('provavel_normal')
    expect(score.suggestedType).toBeNull()
    expect(score.controlPassed).toBe(true)
  })

  it('erros abaixo do limiar continuam como provável visão típica', () => {
    const score = scoreScreening(
      plateSpecs,
      answersWith(
        new Map([
          ['protan-1', null],
          ['deutan-1', '41'],
        ]),
      ),
    )
    expect(score.redGreenErrors).toBe(redGreenErrorThreshold - 1)
    expect(score.outcome).toBe('provavel_normal')
  })

  it('erros no limiar indicam provável deficiência e sugerem o tipo com mais erros', () => {
    const score = scoreScreening(
      plateSpecs,
      answersWith(
        new Map([
          ['deutan-1', null],
          ['deutan-2', null],
          ['deutan-3', '1'],
          ['protan-1', null],
        ]),
      ),
    )
    expect(score.outcome).toBe('provavel_deficiencia')
    expect(score.suggestedType).toBe('deutan')
    expect(score.correct).toBe(plateSpecs.length - 4)
  })

  it('sugere protan quando os erros se concentram nas placas protan', () => {
    const score = scoreScreening(
      plateSpecs,
      answersWith(
        new Map([
          ['protan-1', null],
          ['protan-2', null],
          ['protan-3', null],
          ['deutan-4', null],
        ]),
      ),
    )
    expect(score.suggestedType).toBe('protan')
  })

  it('marca a placa de controle errada', () => {
    const score = scoreScreening(plateSpecs, answersWith(new Map([['demonstracao', null]])))
    expect(score.controlPassed).toBe(false)
  })

  it('normaliza a resposta digitada', () => {
    expect(normalizeAnswer(' 07 ')).toBe('7')
    expect(normalizeAnswer('')).toBeNull()
    expect(normalizeAnswer(null)).toBeNull()
    expect(normalizeAnswer('4 2')).toBe('42')
  })
})

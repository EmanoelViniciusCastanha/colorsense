import type { PlateAnswer, ScreeningPlate } from '@/features/screening/types/plate'
import type {
  ScreeningOutcome,
  ScreeningScore,
  ScreeningSuggestion,
  TypeEvidence,
} from '@/features/screening/types/screening-score'

const noEvidence: TypeEvidence = { redGreen: 0, protan: 0, deutan: 0, tritan: 0 }

export function normalizeAnswer(raw: string | null): string | null {
  if (raw === null) return null
  const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '')
  return digits.length === 0 ? null : digits
}

export function readsAsNormal(plate: ScreeningPlate, answer: string | null): boolean {
  return normalizeAnswer(answer) === plate.expected
}

export function plateEvidence(plate: ScreeningPlate, answer: string | null): TypeEvidence {
  if (plate.role === 'control' || readsAsNormal(plate, answer)) return noEvidence
  if (plate.source === 'ishihara') return { ...noEvidence, redGreen: 1 }
  const seen = normalizeAnswer(answer) ?? ''
  const missing = plate.spec.figures.filter((figure) => !seen.includes(figure.digit))
  const weight = missing.length === 1 && plate.spec.figures.length > 1 ? 2 : 1
  return missing.reduce(
    (evidence, figure) => ({ ...evidence, [figure.axis]: evidence[figure.axis] + weight }),
    noEvidence,
  )
}

export function suggestType(evidence: TypeEvidence): ScreeningSuggestion | null {
  const redGreen = evidence.redGreen + evidence.protan + evidence.deutan
  if (redGreen > 0) {
    if (evidence.protan > evidence.deutan) return 'protan'
    if (evidence.deutan > evidence.protan) return 'deutan'
    return 'vermelho_verde'
  }
  return evidence.tritan > 0 ? 'tritan' : null
}

export function scoreScreening(
  plates: readonly ScreeningPlate[],
  answers: readonly PlateAnswer[],
): ScreeningScore {
  const answersByPlate = new Map(answers.map((a) => [a.plateId, a.value]))
  const answerOf = (plate: ScreeningPlate) => answersByPlate.get(plate.id) ?? null
  const tests = plates.filter((plate) => plate.role === 'test')
  const controlPassed = plates
    .filter((plate) => plate.role === 'control')
    .every((plate) => readsAsNormal(plate, answerOf(plate)))
  const readAsNormal = tests.filter((plate) => readsAsNormal(plate, answerOf(plate))).length
  const discrepancies = tests.length - readAsNormal
  const evidence = tests.reduce((total, plate): TypeEvidence => {
    const current = plateEvidence(plate, answerOf(plate))
    return {
      redGreen: total.redGreen + current.redGreen,
      protan: total.protan + current.protan,
      deutan: total.deutan + current.deutan,
      tritan: total.tritan + current.tritan,
    }
  }, noEvidence)
  const outcome: ScreeningOutcome = !controlPassed
    ? 'inconclusivo'
    : discrepancies === 0
      ? 'sem_sinais'
      : 'alterado'
  const suggestion = outcome === 'alterado' ? suggestType(evidence) : null
  return {
    total: tests.length,
    readAsNormal,
    discrepancies,
    controlPassed,
    outcome,
    evidence,
    suggestion,
  }
}

import { redGreenErrorThreshold } from '@/features/screening/constants/plate-specs'
import type { PlateAnswer, PlateKind, PlateSpec } from '@/features/screening/types/plate'
import type {
  ScreeningOutcome,
  ScreeningScore,
  SuggestedType,
} from '@/features/screening/types/screening-score'

export function normalizeAnswer(raw: string | null): string | null {
  if (raw === null) return null
  const digits = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '')
  return digits.length === 0 ? null : digits
}

export function isCorrect(spec: PlateSpec, answer: string | null): boolean {
  return normalizeAnswer(answer) === spec.answer
}

function countErrors(
  specs: readonly PlateSpec[],
  answers: ReadonlyMap<string, string | null>,
  kind: PlateKind,
) {
  const plates = specs.filter((spec) => spec.kind === kind)
  const errors = plates.filter((spec) => !isCorrect(spec, answers.get(spec.id) ?? null)).length
  return { errors, total: plates.length }
}

export function scoreScreening(
  specs: readonly PlateSpec[],
  answers: readonly PlateAnswer[],
): ScreeningScore {
  const answersByPlate = new Map(answers.map((answer) => [answer.plateId, answer.value]))
  const correct = specs.filter((spec) =>
    isCorrect(spec, answersByPlate.get(spec.id) ?? null),
  ).length
  const protan = countErrors(specs, answersByPlate, 'protan')
  const deutan = countErrors(specs, answersByPlate, 'deutan')
  const control = countErrors(specs, answersByPlate, 'demo')
  const redGreenErrors = protan.errors + deutan.errors
  const outcome: ScreeningOutcome =
    redGreenErrors >= redGreenErrorThreshold ? 'provavel_deficiencia' : 'provavel_normal'
  const suggestedType: SuggestedType | null =
    outcome === 'provavel_deficiencia'
      ? protan.errors > deutan.errors
        ? 'protan'
        : 'deutan'
      : null
  return {
    correct,
    total: specs.length,
    redGreenErrors,
    redGreenTotal: protan.total + deutan.total,
    protanErrors: protan.errors,
    deutanErrors: deutan.errors,
    controlPassed: control.errors === 0,
    outcome,
    suggestedType,
  }
}

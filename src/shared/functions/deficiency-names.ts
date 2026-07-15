import {
  deficiencyTypeNames,
  deficiencyTypes,
  severityAdjectives,
  severityStepLabels,
  severitySteps,
  type DeficiencyType,
  type SeverityStep,
} from '@/shared/constants/deficiency-types'

export function isDeficiencyType(value: string): value is DeficiencyType {
  return deficiencyTypes.some((type) => type === value)
}

export function severityToStep(severity: number): SeverityStep {
  if (severity <= 0.375) return 0
  if (severity <= 0.625) return 1
  if (severity <= 0.875) return 2
  return 3
}

export function toSeverityStep(index: number): SeverityStep {
  if (index <= 0) return 0
  if (index === 1) return 1
  if (index === 2) return 2
  return 3
}

export function stepToSeverity(step: SeverityStep): number {
  return severitySteps[step]
}

export function severityLabel(severity: number): string {
  return severityStepLabels[severityToStep(severity)]
}

export function conditionName(type: DeficiencyType, severity: number): string {
  const step = severityToStep(severity)
  const names = deficiencyTypeNames[type]
  return step === 3 ? names.anopia : `${names.anomaly} ${severityAdjectives[step]}`
}

export function conditionShortName(type: DeficiencyType, severity: number): string {
  const names = deficiencyTypeNames[type]
  return severityToStep(severity) === 3 ? names.anopia : names.anomaly
}

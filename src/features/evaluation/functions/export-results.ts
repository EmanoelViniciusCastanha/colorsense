import { susItemCount } from '@/features/evaluation/constants/sus-statements'
import type { Evaluation } from '@/features/evaluation/types/evaluation'
import type { TestResult } from '@/features/screening/types/test-result'
import { appInfo } from '@/shared/constants/app-info'

export interface ExportPayload {
  readonly app: string
  readonly exportedAt: string
  readonly summary: { readonly participants: number; readonly meanSus: number | null }
  readonly evaluations: readonly Evaluation[]
  readonly screenings: readonly TestResult[]
}

function toCsvCell(value: string | number | null): string {
  if (value === null) return ''
  const text = String(value)
  return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function colorBlindnessLabel(value: boolean | null): string {
  if (value === null) return 'nao_sei'
  return value ? 'sim' : 'nao'
}

export function evaluationsToCsv(evaluations: readonly Evaluation[]): string {
  const questionHeaders = Array.from({ length: susItemCount }, (_, index) => `q${index + 1}`)
  const header = [
    'id',
    'data_hora',
    'apelido',
    'tem_daltonismo',
    ...questionHeaders,
    'pontuacao_sus',
  ]
  const lines = evaluations.map((evaluation) =>
    [
      evaluation.id,
      evaluation.createdAt,
      evaluation.nickname,
      colorBlindnessLabel(evaluation.hasColorBlindness),
      ...evaluation.answers,
      evaluation.score,
    ]
      .map(toCsvCell)
      .join(','),
  )
  return `${[header.join(','), ...lines].join('\n')}\n`
}

export function meanScore(evaluations: readonly Evaluation[]): number | null {
  if (evaluations.length === 0) return null
  const total = evaluations.reduce((sum, evaluation) => sum + evaluation.score, 0)
  return Math.round((total / evaluations.length) * 10) / 10
}

export function buildExportPayload(
  evaluations: readonly Evaluation[],
  screenings: readonly TestResult[],
  now: Date = new Date(),
): ExportPayload {
  return {
    app: appInfo.name,
    exportedAt: now.toISOString(),
    summary: { participants: evaluations.length, meanSus: meanScore(evaluations) },
    evaluations,
    screenings,
  }
}

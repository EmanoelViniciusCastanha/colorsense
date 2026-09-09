import { useMutation } from '@tanstack/react-query'
import { FileJson, FileSpreadsheet } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { ScreenHeader } from '@/components/layout/screen-header'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import {
  buildExportPayload,
  evaluationsToCsv,
  meanScore,
} from '@/features/evaluation/functions/export-results'
import { useEvaluationsQuery } from '@/features/evaluation/hooks/use-evaluations-query'
import {
  exportFileService,
  type ExportFormat,
} from '@/features/evaluation/services/export-file-service'
import { useTestResultsQuery } from '@/features/screening/hooks/use-test-results-query'
import { useTheme } from '@/hooks/use-theme'
import type { RootScreenProps } from '@/router/route-types'
import { space } from '@/shared/constants/theme-tokens'
import { formatDate } from '@/shared/functions/format-date'

const colorBlindnessLabel = (value: boolean | null) => {
  if (value === null) return 'Não sabe'
  return value ? 'Tem daltonismo' : 'Não tem daltonismo'
}

export function EvaluationResultsPage({ navigation }: RootScreenProps<'evaluation-results'>) {
  const { colors } = useTheme()
  const { data: evaluations = [] } = useEvaluationsQuery()
  const { data: screenings = [] } = useTestResultsQuery()
  const exportResults = useMutation({
    mutationFn: (format: ExportFormat) =>
      exportFileService.share(
        format === 'csv'
          ? evaluationsToCsv(evaluations)
          : JSON.stringify(buildExportPayload(evaluations, screenings), null, 2),
        format,
      ),
  })
  const mean = meanScore(evaluations)

  return (
    <Screen
      header={
        <ScreenHeader onBack={() => navigation.goBack()} overline="Resultados da avaliação" />
      }
    >
      <AppText variant="title1" accessibilityRole="header">
        Avaliações salvas
      </AppText>
      <View
        style={styles.stats}
        accessible
        accessibilityLabel={`${evaluations.length} avaliações. Média SUS ${mean ?? 'indisponível'}.`}
      >
        <View style={styles.stat}>
          <AppText variant="label" tone="text2">
            Participantes
          </AppText>
          <AppText variant="display">{String(evaluations.length)}</AppText>
        </View>
        <View style={styles.stat}>
          <AppText variant="label" tone="text2">
            Média SUS
          </AppText>
          <AppText variant="display">{mean === null ? '—' : mean.toFixed(1)}</AppText>
        </View>
      </View>
      <AppText variant="meta" tone="text2">
        {`Triagens registradas neste aparelho: ${screenings.length}.`}
      </AppText>
      <View style={styles.actions}>
        <Button
          label="Exportar CSV"
          icon={FileSpreadsheet}
          disabled={evaluations.length === 0}
          loading={exportResults.isPending && exportResults.variables === 'csv'}
          onPress={() => exportResults.mutate('csv')}
        />
        <Button
          variant="secondary"
          label="Exportar JSON (com triagens)"
          icon={FileJson}
          disabled={evaluations.length === 0 && screenings.length === 0}
          loading={exportResults.isPending && exportResults.variables === 'json'}
          onPress={() => exportResults.mutate('json')}
        />
      </View>
      {exportResults.isError ? (
        <Notice kind="error" live>
          não foi possível exportar os resultados.
        </Notice>
      ) : null}
      <View>
        {evaluations.map((evaluation) => {
          const name = evaluation.nickname ?? `Participante ${evaluation.id}`
          const group = colorBlindnessLabel(evaluation.hasColorBlindness)
          return (
            <View
              key={evaluation.id}
              style={[styles.row, { borderTopColor: colors.line }]}
              accessible
              accessibilityLabel={`${name}, ${group}, pontuação ${evaluation.score}`}
            >
              <View style={styles.flex}>
                <AppText variant="bodyStrong">{name}</AppText>
                <AppText variant="meta" tone="text2">
                  {`${formatDate(evaluation.createdAt)} · ${group}`}
                </AppText>
              </View>
              <AppText variant="code">{evaluation.score.toFixed(1)}</AppText>
            </View>
          )
        })}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  stats: {
    flexDirection: 'row',
    gap: space.lg,
  },
  stat: {
    flex: 1,
  },
  actions: {
    gap: space.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.md,
    borderTopWidth: 1,
  },
  flex: {
    flex: 1,
  },
})

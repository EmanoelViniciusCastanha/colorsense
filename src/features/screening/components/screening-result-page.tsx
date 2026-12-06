import {
  ArrowRight,
  Eye,
  RotateCcw,
  ScanEye,
  SlidersHorizontal,
  Stethoscope,
} from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { ScreenHeader } from '@/components/layout/screen-header'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import { correctionForSuggestion } from '@/features/correction/functions/color-correction'
import { colorCorrectionService } from '@/features/correction/services/color-correction-service'
import { screeningDisclaimer } from '@/features/screening/constants/screening-tips'
import {
  medicalNotice,
  readCountText,
  screeningResultTexts,
  suggestionTexts,
} from '@/features/screening/functions/describe-screening-result'
import { useScreeningStore } from '@/features/screening/stores/use-screening-store'
import { useFinishOnboarding } from '@/hooks/use-finish-onboarding'
import { useTheme } from '@/hooks/use-theme'
import type { RootScreenProps } from '@/router/route-types'
import { appRoutes } from '@/shared/constants/app-routes'
import { deficiencyTypeNames } from '@/shared/constants/deficiency-types'
import { border, radius, space } from '@/shared/constants/theme-tokens'

export function ScreeningResultPage({ navigation, route }: RootScreenProps<'screening-result'>) {
  const { colors } = useTheme()
  const finishOnboarding = useFinishOnboarding()
  const resetScreening = useScreeningStore((state) => state.reset)
  const { score } = route.params
  const result = screeningResultTexts[score.outcome]
  const suggestion = score.suggestion ? suggestionTexts[score.suggestion] : null
  const suggestedMode = score.suggestion ? correctionForSuggestion(score.suggestion) : null
  const canActivate = suggestedMode !== null && colorCorrectionService.status().canWrite
  const ResultIcon =
    score.outcome === 'alterado' ? ScanEye : score.outcome === 'sem_sinais' ? Eye : RotateCcw
  const count = score.controlPassed ? `${readCountText(score.readAsNormal, score.total)}.` : null
  const announcement = `Resultado da triagem: ${result.title}. ${count ?? ''} ${result.description}`

  const retry = () => {
    resetScreening()
    navigation.replace(appRoutes.screeningTest)
  }

  const activateSuggested = async () => {
    if (suggestedMode) await colorCorrectionService.activate(suggestedMode)
    finishOnboarding(appRoutes.correction)
  }

  return (
    <Screen header={<ScreenHeader overline="Resultado da triagem" />}>
      <View
        testID="screening-result"
        accessible
        accessibilityRole="summary"
        accessibilityLiveRegion="assertive"
        accessibilityLabel={announcement}
        style={[styles.result, { borderColor: colors.ink, backgroundColor: colors.surface }]}
      >
        <View style={[styles.icon, { borderColor: colors.ink }]}>
          <ResultIcon color={colors.text} size={32} strokeWidth={2} />
        </View>
        <AppText variant="title1">{result.title}</AppText>
        {count ? <AppText variant="bodyStrong">{count}</AppText> : null}
        <AppText variant="body" tone="text2">
          {result.description}
        </AppText>
      </View>

      {suggestion ? (
        <View
          testID="screening-suggestion"
          accessible
          accessibilityLabel={`Tipo sugerido: ${suggestion.title}. ${suggestion.description}`}
          style={[styles.card, { borderColor: colors.line, backgroundColor: colors.surface }]}
        >
          <AppText variant="label" tone="text2">
            Tipo sugerido
          </AppText>
          <AppText variant="title2">{suggestion.title}</AppText>
          <AppText variant="body" tone="text2">
            {suggestion.description}
          </AppText>
        </View>
      ) : null}

      {score.outcome === 'alterado' ? (
        <View style={styles.doctor}>
          <Stethoscope color={colors.text} size={24} strokeWidth={2} accessible={false} />
          <View style={styles.flex}>
            <Notice kind="warning" prefix="Procure um oftalmologista:">
              {medicalNotice}
            </Notice>
          </View>
        </View>
      ) : (
        <Notice kind="warning">{screeningDisclaimer}</Notice>
      )}

      <View style={styles.actions}>
        {suggestedMode && canActivate ? (
          <Button
            label={`Ligar a correção: ${deficiencyTypeNames[suggestedMode].anomaly.toLowerCase()}`}
            icon={SlidersHorizontal}
            onPress={() => void activateSuggested()}
            accessibilityHint="Liga a correção de cores do Android no tipo sugerido e abre a tela de correção"
            testID="activate-suggested"
          />
        ) : null}
        {suggestedMode && !canActivate ? (
          <Button
            label="Ver a correção de cores"
            icon={SlidersHorizontal}
            onPress={() => finishOnboarding(appRoutes.correction)}
            accessibilityHint="Abre a tela de correção com o tipo sugerido"
            testID="go-correction"
          />
        ) : null}
        {score.outcome === 'inconclusivo' ? (
          <Button label="Refazer o teste" icon={RotateCcw} onPress={retry} testID="retry" />
        ) : null}
        <Button
          variant={score.outcome === 'sem_sinais' ? 'primary' : 'secondary'}
          label="Ir para o início"
          trailingIcon={ArrowRight}
          onPress={() => finishOnboarding(appRoutes.home)}
          testID="go-home"
        />
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  result: {
    borderWidth: border.focus,
    borderRadius: radius.cardLg,
    padding: space.xl,
    gap: space.sm,
  },
  icon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: border.focus,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.sm,
  },
  card: {
    gap: space.xs,
    padding: space.lg,
    borderWidth: border.hairline,
    borderRadius: radius.card,
  },
  doctor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  flex: {
    flex: 1,
  },
  actions: {
    gap: space.sm,
  },
})

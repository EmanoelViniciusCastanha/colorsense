import {
  ArrowRight,
  Eye,
  PowerOff,
  RotateCcw,
  ScanEye,
  SlidersHorizontal,
  Stethoscope,
} from 'lucide-react-native'
import { useEffect, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { ScreenHeader } from '@/components/layout/screen-header'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import { correctionLevels } from '@/features/correction/constants/correction-modes'
import {
  correctionForSuggestion,
  formatLevel,
} from '@/features/correction/functions/color-correction'
import { colorCorrectionService } from '@/features/correction/services/color-correction-service'
import { SuggestionReasons } from '@/features/screening/components/suggestion-reasons'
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
  const [system] = useState(colorCorrectionService.status)
  const canActivate = suggestedMode !== null && system.canWrite
  const [applied, setApplied] = useState<'applying' | 'on' | 'off' | 'failed'>('applying')
  const started = useRef(false)
  const ResultIcon =
    score.outcome === 'alterado' ? ScanEye : score.outcome === 'sem_sinais' ? Eye : RotateCcw
  const count = score.controlPassed ? `${readCountText(score.readAsNormal, score.total)}.` : null
  const announcement = `Resultado da triagem: ${result.title}. ${count ?? ''} ${result.description}`

  const retry = () => {
    resetScreening()
    navigation.replace(appRoutes.screeningTest)
  }

  useEffect(() => {
    if (!suggestedMode || !canActivate || started.current) return
    started.current = true
    void colorCorrectionService
      .applySuggestion(suggestedMode)
      .then((written) => setApplied(written ? 'on' : 'failed'))
  }, [canActivate, suggestedMode])

  const turnOff = async () => {
    if (await colorCorrectionService.setEnabled(false)) setApplied('off')
  }

  const modeName = suggestedMode ? deficiencyTypeNames[suggestedMode].anomaly : ''
  const levelText = system.levelSupported
    ? `, na intensidade padrão (${formatLevel(correctionLevels.initial)})`
    : ''
  const appliedTexts = {
    applying: 'Ligando a correção de cores do Android...',
    on: `O ColorSense ligou a correção de cores do Android em ${modeName.toLowerCase()}${levelText}, por causa das placas abaixo. Ajuste o tipo e a intensidade como preferir na aba Correção, ou desligue pela notificação.`,
    off: 'A correção foi desligada. Você pode ligá-la de novo na aba Correção.',
    failed: 'Não foi possível ligar a correção sozinho. Escolha o tipo na aba Correção.',
  } as const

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

      {suggestedMode && canActivate ? (
        <Notice kind="info" prefix="Correção ligada sozinha:" live>
          {appliedTexts[applied]}
        </Notice>
      ) : null}

      {suggestedMode && !canActivate ? (
        <Notice kind="info" prefix={`Tipo a escolher: ${modeName}.`}>
          Sem a liberação do controle automático, o app não muda o sistema sozinho. Na aba Correção,
          ele mostra o passo a passo e abre a tela certa do Android.
        </Notice>
      ) : null}

      {score.suggestion ? (
        <SuggestionReasons
          title="Por que este tipo"
          suggestion={score.suggestion}
          evidence={score.evidence}
          findings={score.findings}
        />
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
        {suggestedMode ? (
          <Button
            label={canActivate ? 'Ajustar tipo e intensidade' : 'Ver como ligar a correção'}
            icon={SlidersHorizontal}
            onPress={() => finishOnboarding(appRoutes.correction)}
            accessibilityHint="Abre a aba Correção"
            testID="go-correction"
          />
        ) : null}
        {suggestedMode && canActivate && applied === 'on' ? (
          <Button
            variant="secondary"
            label="Desligar a correção"
            icon={PowerOff}
            onPress={() => void turnOff()}
            testID="turn-off-suggested"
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

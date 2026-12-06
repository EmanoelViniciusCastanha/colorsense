import { ExternalLink } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { ScreenHeader } from '@/components/layout/screen-header'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import { AutomaticControls } from '@/features/correction/components/automatic-controls'
import { AutomaticSetup } from '@/features/correction/components/automatic-setup'
import { GuidedCorrection } from '@/features/correction/components/guided-correction'
import { correctionForSuggestion } from '@/features/correction/functions/color-correction'
import { useColorCorrection } from '@/features/correction/hooks/use-color-correction'
import { useLastScreeningStore } from '@/features/preferences/stores/use-last-screening-store'
import { SuggestionReasons } from '@/features/screening/components/suggestion-reasons'
import { useTheme } from '@/hooks/use-theme'
import { deficiencyTypeNames } from '@/shared/constants/deficiency-types'
import { space } from '@/shared/constants/theme-tokens'

export function CorrectionPage() {
  const { colors } = useTheme()
  const correction = useColorCorrection()
  const lastScreening = useLastScreeningStore((state) => state.lastScreening)
  const suggestion = lastScreening?.suggestion ?? null
  const suggestedMode = suggestion ? correctionForSuggestion(suggestion) : null

  const openSystemButton = (variant: 'primary' | 'secondary') => (
    <Button
      variant={variant}
      label="Abrir a correção de cores do Android"
      icon={ExternalLink}
      onPress={() => void correction.openSystemSettings()}
      accessibilityHint="Abre a tela de correção de cor nas configurações de acessibilidade"
      testID="open-system-correction"
    />
  )

  return (
    <Screen header={<ScreenHeader overline="Correção" />}>
      <View style={styles.section}>
        <AppText variant="title1" accessibilityRole="header">
          Correção de cores do Android
        </AppText>
        <AppText variant="body" tone="text2">
          É a correção de acessibilidade do próprio sistema: o Android recalcula a cor de cada ponto
          da tela, em qualquer aplicativo, sem nada por cima da tela.
        </AppText>
      </View>

      {suggestion && lastScreening && lastScreening.findings.length > 0 ? (
        <SuggestionReasons
          title={`Escolhido pela triagem: ${deficiencyTypeNames[correctionForSuggestion(suggestion)].anomaly.toLowerCase()}`}
          suggestion={suggestion}
          evidence={lastScreening.evidence}
          findings={lastScreening.findings}
        >
          <AppText variant="body" tone="text2">
            A sugestão não é um diagnóstico: confirme o tipo com um oftalmologista.
          </AppText>
        </SuggestionReasons>
      ) : suggestedMode ? (
        <Notice kind="info" prefix="Sugestão da triagem:">
          {`comece pelo modo ${deficiencyTypeNames[suggestedMode].anomaly.toLowerCase()}. A sugestão não é um diagnóstico: confirme o tipo com um oftalmologista.`}
        </Notice>
      ) : null}

      {!correction.available ? (
        <Notice kind="warning" prefix="Indisponível:">
          a correção de cores só pode ser controlada no aplicativo instalado no Android.
        </Notice>
      ) : correction.canWrite ? (
        <>
          <AutomaticControls correction={correction} suggestedMode={suggestedMode} />
          {openSystemButton('secondary')}
        </>
      ) : (
        <>
          <GuidedCorrection
            enabled={correction.enabled}
            mode={correction.mode}
            suggestedMode={suggestedMode}
          />
          {openSystemButton('primary')}
          <View style={[styles.divider, { backgroundColor: colors.line }]} />
          <AutomaticSetup correction={correction} />
        </>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  section: {
    gap: space.md,
  },
  divider: {
    height: 1,
    marginVertical: space.sm,
  },
})

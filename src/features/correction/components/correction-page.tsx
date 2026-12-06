import { ExternalLink } from 'lucide-react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { ScreenHeader } from '@/components/layout/screen-header'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { ChoiceCard } from '@/components/ui/choice-card'
import { FeatureToggle } from '@/components/ui/feature-toggle'
import { Notice } from '@/components/ui/notice'
import { RangeSlider } from '@/components/ui/range-slider'
import { CorrectionSetup } from '@/features/correction/components/correction-setup'
import {
  correctionLevels,
  correctionModeLabels,
  correctionModes,
} from '@/features/correction/constants/correction-modes'
import {
  correctionForSuggestion,
  formatLevel,
} from '@/features/correction/functions/color-correction'
import { useColorCorrection } from '@/features/correction/hooks/use-color-correction'
import { useLastScreeningStore } from '@/features/preferences/stores/use-last-screening-store'
import { deficiencyTypeNames } from '@/shared/constants/deficiency-types'
import { space } from '@/shared/constants/theme-tokens'

export function CorrectionPage() {
  const correction = useColorCorrection()
  const suggestion = useLastScreeningStore((state) => state.lastScreening?.suggestion ?? null)
  const suggestedMode = suggestion ? correctionForSuggestion(suggestion) : null
  const [draftLevel, setDraftLevel] = useState<number | null>(null)

  const commitLevel = (level: number) => {
    setDraftLevel(null)
    correction.setLevel(level)
  }

  return (
    <Screen header={<ScreenHeader overline="Correção" />}>
      <View style={styles.section}>
        <AppText variant="title1" accessibilityRole="header">
          Correção de cores do Android
        </AppText>
        <AppText variant="body" tone="text2">
          É a correção de acessibilidade do próprio sistema: o Android recalcula a cor de cada ponto
          da tela, em qualquer aplicativo, sem nada por cima da tela. O ColorSense liga a correção e
          escolhe o tipo e a intensidade.
        </AppText>
      </View>

      {suggestedMode ? (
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
          <FeatureToggle
            testID="correction-toggle"
            label="Correção de cores"
            value={correction.enabled}
            onValueChange={(enabled) => void correction.setEnabled(enabled)}
          />

          <View style={styles.section}>
            <AppText variant="title2" accessibilityRole="header">
              Tipo
            </AppText>
            <View accessibilityRole="radiogroup" style={styles.options}>
              {correctionModes.map((mode) => (
                <ChoiceCard
                  key={mode}
                  testID={`correction-${mode}`}
                  title={correctionModeLabels[mode].title}
                  description={
                    mode === suggestedMode
                      ? `${correctionModeLabels[mode].description} Sugerido pela sua triagem.`
                      : correctionModeLabels[mode].description
                  }
                  selected={correction.mode === mode}
                  onPress={() => correction.setMode(mode)}
                  compact
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <AppText variant="title2" accessibilityRole="header">
              Intensidade
            </AppText>
            {correction.levelSupported ? (
              <RangeSlider
                testID="correction-level"
                label="Intensidade da correção"
                value={draftLevel ?? correction.level}
                min={correctionLevels.min}
                max={correctionLevels.max}
                step={1}
                formatValue={formatLevel}
                onChange={setDraftLevel}
                onCommit={commitLevel}
                minLabel="Suave"
                maxLabel="Forte"
                disabled={!correction.enabled}
                disabledHint="Ligue a correção para ajustar a intensidade."
              />
            ) : (
              <Notice kind="info" prefix="Intensidade:">
                o ajuste de intensidade da correção existe a partir do Android 15. Nesta versão, o
                sistema usa uma intensidade fixa.
              </Notice>
            )}
          </View>

          <Notice kind="info" prefix="Notificação:">
            enquanto a correção estiver ligada, uma notificação fixa mostra o tipo e a intensidade e
            tem o botão "Desligar correção".
          </Notice>
        </>
      ) : (
        <CorrectionSetup />
      )}

      {correction.available ? (
        <Button
          variant="secondary"
          label="Abrir a correção de cores do Android"
          icon={ExternalLink}
          onPress={correction.openSystemSettings}
          accessibilityHint="Abre a tela de correção de cor nas configurações de acessibilidade"
          testID="open-system-correction"
        />
      ) : null}
    </Screen>
  )
}

const styles = StyleSheet.create({
  section: {
    gap: space.md,
  },
  options: {
    gap: space.sm,
  },
})

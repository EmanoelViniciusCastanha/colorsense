import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { AppText } from '@/components/ui/app-text'
import { ChoiceCard } from '@/components/ui/choice-card'
import { FeatureToggle } from '@/components/ui/feature-toggle'
import { Notice } from '@/components/ui/notice'
import { RangeSlider } from '@/components/ui/range-slider'
import {
  correctionLevels,
  correctionModeLabels,
  correctionModes,
} from '@/features/correction/constants/correction-modes'
import { formatLevel } from '@/features/correction/functions/color-correction'
import type { useColorCorrection } from '@/features/correction/hooks/use-color-correction'
import type { DeficiencyType } from '@/shared/constants/deficiency-types'
import { space } from '@/shared/constants/theme-tokens'

interface AutomaticControlsProps {
  readonly correction: ReturnType<typeof useColorCorrection>
  readonly suggestedMode: DeficiencyType | null
}

export function AutomaticControls({ correction, suggestedMode }: AutomaticControlsProps) {
  const [draftLevel, setDraftLevel] = useState<number | null>(null)
  const enabled = correction.enabled === true

  const commitLevel = (level: number) => {
    setDraftLevel(null)
    correction.setLevel(level)
  }

  return (
    <>
      <FeatureToggle
        testID="correction-toggle"
        label="Correção de cores"
        value={enabled}
        onValueChange={(next) => void correction.setEnabled(next)}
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
          <>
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
              disabled={!enabled}
              disabledHint="Ligue a correção para ajustar a intensidade."
            />
            {correction.levelFromSystem ? null : (
              <AppText variant="meta" tone="text2">
                O Android não deixa o app ler a intensidade: o valor mostrado é o último escolhido
                aqui. Se você mudar a intensidade na tela do sistema, ela não aparece no ColorSense.
              </AppText>
            )}
          </>
        ) : (
          <Notice kind="info" prefix="Intensidade:">
            o ajuste de intensidade da correção existe a partir do Android 15. Nesta versão, o
            sistema usa uma intensidade fixa.
          </Notice>
        )}
      </View>

      <Notice kind="info" prefix="Notificação:">
        enquanto a correção estiver ligada, uma notificação fixa mostra o tipo e a intensidade e tem
        o botão "Desligar correção".
      </Notice>
    </>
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

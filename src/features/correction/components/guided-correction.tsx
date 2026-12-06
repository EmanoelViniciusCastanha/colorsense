import { StyleSheet, View } from 'react-native'

import { AppText } from '@/components/ui/app-text'
import { Notice } from '@/components/ui/notice'
import { correctionModeLabels } from '@/features/correction/constants/correction-modes'
import { guidedSteps, systemMatch } from '@/features/correction/functions/guided-correction'
import { useTheme } from '@/hooks/use-theme'
import type { DeficiencyType } from '@/shared/constants/deficiency-types'
import { border, radius, space } from '@/shared/constants/theme-tokens'

interface GuidedCorrectionProps {
  readonly enabled: boolean | null
  readonly mode: DeficiencyType | null
  readonly suggestedMode: DeficiencyType | null
}

const statusTexts = {
  unknown: 'Não foi possível ler a correção deste aparelho. Confira na tela do sistema.',
  off: 'A correção de cores está desligada.',
  on: 'A correção de cores está ligada.',
  matches: 'A correção está ligada no tipo sugerido pela sua triagem.',
  different: 'A correção está ligada, mas em outro tipo que não o sugerido pela sua triagem.',
} as const

export function GuidedCorrection({ enabled, mode, suggestedMode }: GuidedCorrectionProps) {
  const { colors } = useTheme()
  const match = systemMatch(enabled, mode, suggestedMode)
  const target = suggestedMode ?? 'deutan'
  const current = enabled && mode ? ` Tipo no sistema: ${correctionModeLabels[mode].title}.` : ''
  const steps = guidedSteps(correctionModeLabels[target].title)

  return (
    <View style={styles.section}>
      <View
        testID="system-correction-status"
        accessible
        accessibilityLabel={`No sistema: ${statusTexts[match]}${current}`}
        style={[styles.card, { borderColor: colors.line, backgroundColor: colors.surface }]}
      >
        <AppText variant="label" tone="text2">
          No sistema
        </AppText>
        <AppText variant="bodyStrong">{statusTexts[match]}</AppText>
        {current ? (
          <AppText variant="body" tone="text2">
            {current.trim()}
          </AppText>
        ) : null}
      </View>

      <AppText variant="title2" accessibilityRole="header">
        Como ligar
      </AppText>
      <View>
        {steps.map((step, index) => (
          <View key={step} style={[styles.step, { borderTopColor: colors.line }]}>
            <AppText variant="label" tone="text2" accessible={false}>
              {`0${index + 1}`}
            </AppText>
            <AppText
              variant="body"
              style={styles.flex}
              accessibilityLabel={`Passo ${index + 1}: ${step}`}
            >
              {step}
            </AppText>
          </View>
        ))}
      </View>
      <Notice kind="info" prefix="Atalho:">
        {
          'na mesma tela do sistema, ative o atalho da correção de cor ou adicione o bloco "Correção de cor" às Configurações rápidas para ligar e desligar com um toque.'
        }
      </Notice>
    </View>
  )
}

const styles = StyleSheet.create({
  section: {
    gap: space.md,
  },
  card: {
    gap: space.xs,
    padding: space.lg,
    borderWidth: border.hairline,
    borderRadius: radius.card,
  },
  step: {
    flexDirection: 'row',
    gap: space.lg,
    paddingVertical: space.md,
    borderTopWidth: 1,
  },
  flex: {
    flex: 1,
  },
})

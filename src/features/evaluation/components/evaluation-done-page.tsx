import { ArrowRight, Check } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { ScreenHeader } from '@/components/layout/screen-header'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { gradeSus } from '@/features/evaluation/functions/score-sus'
import { useFinishOnboarding } from '@/hooks/use-finish-onboarding'
import { useTheme } from '@/hooks/use-theme'
import type { RootScreenProps } from '@/router/route-types'
import { appRoutes } from '@/shared/constants/app-routes'
import { border, radius, space } from '@/shared/constants/theme-tokens'

export function EvaluationDonePage({ route }: RootScreenProps<'evaluation-done'>) {
  const { colors } = useTheme()
  const finishOnboarding = useFinishOnboarding()
  const { score } = route.params
  const grade = gradeSus(score).adjective.toLowerCase()

  return (
    <Screen header={<ScreenHeader overline="Avaliação" />}>
      <View
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel="Obrigado! Sua avaliação foi salva."
        style={[styles.card, { borderColor: colors.ink, backgroundColor: colors.surface }]}
      >
        <View style={[styles.icon, { backgroundColor: colors.ink }]}>
          <Check color={colors.onInk} size={28} strokeWidth={3} />
        </View>
        <AppText variant="title1">Obrigado!</AppText>
        <AppText variant="body" tone="text2">
          Sua avaliação foi salva neste aparelho e vai ajudar a pesquisa do ColorSense.
        </AppText>
        <AppText variant="meta" tone="text2">
          {`Pontuação SUS desta avaliação: ${score.toFixed(1)} de 100 (${grade}).`}
        </AppText>
      </View>
      <Button
        label="Voltar ao app"
        trailingIcon={ArrowRight}
        onPress={() => finishOnboarding(appRoutes.home)}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  card: {
    borderWidth: border.focus,
    borderRadius: radius.cardLg,
    padding: space.xl,
    gap: space.sm,
  },
  icon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.sm,
  },
})

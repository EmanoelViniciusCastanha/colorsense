import { ArrowRight, ClipboardList, Eye, RotateCcw, ScanEye, UserPlus } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { ScreenHeader } from '@/components/layout/screen-header'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import { describeScreeningScore } from '@/features/screening/functions/describe-screening-score'
import { useScreeningStore } from '@/features/screening/stores/use-screening-store'
import { useFinishOnboarding } from '@/hooks/use-finish-onboarding'
import { useTheme } from '@/hooks/use-theme'
import type { RootScreenProps } from '@/router/route-types'
import { appRoutes } from '@/shared/constants/app-routes'
import { border, radius, space } from '@/shared/constants/theme-tokens'

export function ScreeningResultPage({ navigation, route }: RootScreenProps<'screening-result'>) {
  const { colors } = useTheme()
  const finishOnboarding = useFinishOnboarding()
  const resetScreening = useScreeningStore((state) => state.reset)
  const { score } = route.params
  const result = describeScreeningScore(score)
  const ResultIcon =
    result.kind === 'deficiency' ? ScanEye : result.kind === 'typical' ? Eye : RotateCcw
  const announcement = `Resultado da triagem: ${result.title}. Você acertou ${score.correct} de ${score.total} placas. ${result.description}`

  const retry = () => {
    resetScreening()
    navigation.replace(appRoutes.screeningTest)
  }

  return (
    <Screen header={<ScreenHeader overline="Resultado da triagem" />}>
      <View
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
        <AppText variant="bodyStrong">{`Você acertou ${score.correct} de ${score.total} placas.`}</AppText>
        <AppText variant="body" tone="text2">
          {result.description}
        </AppText>
      </View>

      <Notice kind="warning">
        esta é uma triagem e não substitui avaliação médica. Para confirmar qualquer resultado,
        procure um oftalmologista.
      </Notice>

      <View style={styles.actions}>
        {result.kind === 'deficiency' ? (
          <Button
            label="Configurar meu perfil"
            icon={UserPlus}
            onPress={() =>
              navigation.navigate(appRoutes.profileForm, {
                suggestedType: score.suggestedType ?? 'deutan',
                fromScreening: true,
              })
            }
            accessibilityHint="Abre o perfil com um tipo sugerido, que você pode alterar"
          />
        ) : null}
        {result.kind === 'inconclusive' ? (
          <Button label="Refazer o teste" icon={RotateCcw} onPress={retry} />
        ) : null}
        <Button
          variant={result.kind === 'typical' ? 'primary' : 'secondary'}
          label="Começar a usar o app"
          trailingIcon={ArrowRight}
          onPress={() => finishOnboarding(appRoutes.home)}
        />
        <Button
          variant="secondary"
          label="Avaliar o app"
          icon={ClipboardList}
          onPress={() => navigation.navigate(appRoutes.evaluation)}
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
  actions: {
    gap: space.sm,
  },
})

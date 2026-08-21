import { ArrowRight } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { ScreenHeader } from '@/components/layout/screen-header'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import { plateSpecs } from '@/features/screening/constants/plate-specs'
import { screeningTips } from '@/features/screening/constants/screening-tips'
import { useScreeningStore } from '@/features/screening/stores/use-screening-store'
import { useTheme } from '@/hooks/use-theme'
import type { RootScreenProps } from '@/router/route-types'
import { appRoutes } from '@/shared/constants/app-routes'
import { space } from '@/shared/constants/theme-tokens'

export function ScreeningIntroPage({ navigation }: RootScreenProps<'screening-intro'>) {
  const { colors } = useTheme()
  const resetScreening = useScreeningStore((state) => state.reset)

  const start = () => {
    resetScreening()
    navigation.replace(appRoutes.screeningTest)
  }

  return (
    <Screen
      header={<ScreenHeader onBack={() => navigation.goBack()} overline="Triagem" />}
      footer={<Button label="Iniciar teste" trailingIcon={ArrowRight} onPress={start} />}
    >
      <View style={styles.intro}>
        <AppText variant="title1" accessibilityRole="header">
          Teste de triagem de cores
        </AppText>
        <AppText variant="body" tone="text2">
          {`Você verá ${plateSpecs.length} círculos formados por pontos coloridos. Em cada um, digite o número que enxergar. Leva cerca de 2 minutos e qualquer pessoa pode fazer.`}
        </AppText>
      </View>
      <Notice kind="warning">
        esta é uma triagem e não substitui avaliação médica. Ela indica apenas se vale procurar um
        oftalmologista.
      </Notice>
      <View>
        {screeningTips.map((tip, index) => (
          <View key={tip} style={[styles.tip, { borderTopColor: colors.line }]}>
            <AppText variant="label" tone="text2" accessible={false}>
              {`0${index + 1}`}
            </AppText>
            <AppText variant="body" style={styles.flex}>
              {tip}
            </AppText>
          </View>
        ))}
      </View>
      <Notice kind="info" prefix="Sobre as placas:">
        são geradas pelo próprio app a partir de linhas de confusão de cor. Não são as placas de
        Ishihara. A tela do celular não é calibrada, então o resultado é apenas indicativo.
      </Notice>
    </Screen>
  )
}

const styles = StyleSheet.create({
  intro: {
    gap: space.sm,
  },
  tip: {
    flexDirection: 'row',
    gap: space.lg,
    paddingVertical: space.md,
    borderTopWidth: 1,
  },
  flex: {
    flex: 1,
  },
})

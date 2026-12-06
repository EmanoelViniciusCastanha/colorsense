import { ArrowRight } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { ScreenHeader } from '@/components/layout/screen-header'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import { colorCorrectionService } from '@/features/correction/services/color-correction-service'
import { screeningPlates } from '@/features/screening/constants/screening-plates'
import {
  plateSourceNotice,
  screeningDisclaimer,
  screeningTips,
} from '@/features/screening/constants/screening-tips'
import { useScreeningStore } from '@/features/screening/stores/use-screening-store'
import { useTheme } from '@/hooks/use-theme'
import type { RootScreenProps } from '@/router/route-types'
import { appRoutes } from '@/shared/constants/app-routes'
import { space } from '@/shared/constants/theme-tokens'

export function ScreeningIntroPage({ navigation }: RootScreenProps<'screening-intro'>) {
  const { colors } = useTheme()
  const resetScreening = useScreeningStore((state) => state.reset)

  const start = () => {
    colorCorrectionService.turnOff()
    resetScreening()
    navigation.replace(appRoutes.screeningTest)
  }

  return (
    <Screen
      header={<ScreenHeader onBack={() => navigation.goBack()} overline="Triagem" />}
      footer={
        <Button
          label="Iniciar teste"
          trailingIcon={ArrowRight}
          onPress={start}
          testID="start-screening"
        />
      }
    >
      <View style={styles.intro}>
        <AppText variant="title1" accessibilityRole="header">
          Teste de triagem de daltonismo
        </AppText>
        <AppText variant="body" tone="text2">
          {`Você verá ${screeningPlates.length} placas formadas por pontos coloridos, uma por vez. Em cada uma, digite os números que enxergar ou toque em "Não vejo número". Leva cerca de 3 minutos.`}
        </AppText>
      </View>
      <Notice kind="warning">{screeningDisclaimer}</Notice>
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
        {plateSourceNotice}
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

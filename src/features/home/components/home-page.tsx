import { Eye, SlidersHorizontal } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'

import { AppLogo } from '@/components/layout/app-logo'
import { Screen } from '@/components/layout/screen'
import { ActionCard } from '@/components/ui/action-card'
import { AppText } from '@/components/ui/app-text'
import { FeatureToggle } from '@/components/ui/feature-toggle'
import { Notice } from '@/components/ui/notice'
import { correctionModeLabels } from '@/features/correction/constants/correction-modes'
import { useColorCorrection } from '@/features/correction/hooks/use-color-correction'
import { useLastScreeningStore } from '@/features/preferences/stores/use-last-screening-store'
import {
  readCountText,
  screeningResultTexts,
  suggestionTexts,
} from '@/features/screening/functions/describe-screening-result'
import { useTheme } from '@/hooks/use-theme'
import type { TabScreenProps } from '@/router/route-types'
import { appRoutes } from '@/shared/constants/app-routes'
import { border, radius, space } from '@/shared/constants/theme-tokens'
import { formatDate } from '@/shared/functions/format-date'

export function HomePage({ navigation }: TabScreenProps<'home'>) {
  const { colors } = useTheme()
  const correction = useColorCorrection()
  const lastScreening = useLastScreeningStore((state) => state.lastScreening)

  const screeningSummary = lastScreening
    ? `${screeningResultTexts[lastScreening.outcome].title}. ${readCountText(lastScreening.readAsNormal, lastScreening.total)}, em ${formatDate(lastScreening.date)}.`
    : 'Você ainda não fez o teste de triagem.'
  const suggestion = lastScreening?.suggestion ? suggestionTexts[lastScreening.suggestion] : null

  return (
    <Screen
      header={
        <View style={styles.header}>
          <AppLogo />
        </View>
      }
    >
      <View
        testID="last-screening"
        accessible
        accessibilityLabel={`Última triagem: ${screeningSummary} ${suggestion ? `${suggestion.title}. Confirme com um oftalmologista.` : ''}`}
        style={[styles.card, { borderColor: colors.line, backgroundColor: colors.surface }]}
      >
        <AppText variant="label" tone="text2">
          Última triagem
        </AppText>
        <AppText variant="bodyStrong">{screeningSummary}</AppText>
        {suggestion ? (
          <AppText variant="body" tone="text2">
            {`${suggestion.title}. Confirme com um oftalmologista.`}
          </AppText>
        ) : null}
      </View>

      {correction.canWrite ? (
        <FeatureToggle
          testID="home-correction-toggle"
          label={
            correction.mode
              ? `Correção: ${correctionModeLabels[correction.mode].title}`
              : 'Correção de cores'
          }
          value={correction.enabled === true}
          onValueChange={(enabled) => void correction.setEnabled(enabled)}
        />
      ) : null}

      <View style={styles.section}>
        <ActionCard
          testID="go-screening"
          title={lastScreening ? 'Refazer o teste de triagem' : 'Fazer o teste de triagem'}
          description="Nove placas, cerca de 3 minutos"
          icon={Eye}
          onPress={() => navigation.navigate(appRoutes.screeningIntro)}
        />
        <ActionCard
          testID="go-correction"
          title="Correção de cores"
          description="Tipo, intensidade e notificação"
          icon={SlidersHorizontal}
          accent="neutral"
          onPress={() => navigation.navigate(appRoutes.correction)}
        />
      </View>

      <Notice kind="warning">a triagem não substitui a avaliação de um oftalmologista.</Notice>
    </Screen>
  )
}

const styles = StyleSheet.create({
  header: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
  },
  card: {
    gap: space.xs,
    padding: space.lg,
    borderWidth: border.hairline,
    borderRadius: radius.card,
  },
  section: {
    gap: space.md,
  },
})

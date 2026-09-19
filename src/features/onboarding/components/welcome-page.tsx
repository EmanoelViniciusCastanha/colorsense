import { ArrowRight, Eye } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'

import { AppLogo } from '@/components/layout/app-logo'
import { Screen } from '@/components/layout/screen'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import { TextLink } from '@/components/ui/text-link'
import { welcomeSteps, welcomeSwatches } from '@/features/onboarding/constants/welcome-content'
import { useFinishOnboarding } from '@/hooks/use-finish-onboarding'
import { useTheme } from '@/hooks/use-theme'
import type { RootScreenProps } from '@/router/route-types'
import { appRoutes } from '@/shared/constants/app-routes'
import { border, radius, space } from '@/shared/constants/theme-tokens'

export function WelcomePage({ navigation }: RootScreenProps<'welcome'>) {
  const { colors } = useTheme()
  const finishOnboarding = useFinishOnboarding()

  return (
    <Screen
      header={
        <View style={styles.header}>
          <AppLogo />
          <AppText variant="label" tone="text2">
            PT-BR
          </AppText>
        </View>
      }
    >
      <View style={styles.hero} accessible={false} importantForAccessibility="no-hide-descendants">
        {welcomeSwatches.map((swatch) => (
          <View
            key={swatch.name}
            style={[
              styles.card,
              {
                transform: [{ rotate: swatch.rotate }],
                borderColor: colors.ink,
                backgroundColor: colors.surface,
              },
            ]}
          >
            <View style={[styles.cardColor, { backgroundColor: swatch.hex }]} />
            <View style={styles.cardLabel}>
              <AppText variant="metaStrong">{swatch.name}</AppText>
              <AppText variant="code" tone="text2">
                {swatch.hex}
              </AppText>
            </View>
          </View>
        ))}
      </View>
      <AppText variant="title1" accessibilityRole="header">
        Saiba o nome de cada cor, quando precisar.
      </AppText>
      <View>
        {welcomeSteps.map((step, index) => (
          <View key={step} style={[styles.step, { borderTopColor: colors.line }]}>
            <AppText variant="label" tone="text2" accessible={false}>
              {`0${index + 1}`}
            </AppText>
            <AppText
              variant="body"
              style={styles.stepText}
              accessibilityLabel={`Passo ${index + 1}: ${step}`}
            >
              {step}
            </AppText>
          </View>
        ))}
      </View>
      <Notice kind="warning">
        o ColorSense não faz diagnóstico e não substitui avaliação médica.
      </Notice>
      <View style={styles.actions}>
        <Button
          label="Começar"
          trailingIcon={ArrowRight}
          onPress={() => navigation.navigate(appRoutes.profileForm)}
          accessibilityHint="Cria o seu perfil de visão"
        />
        <Button
          variant="secondary"
          label="Fazer o teste de triagem"
          icon={Eye}
          onPress={() => navigation.navigate(appRoutes.screeningIntro)}
          accessibilityHint="Teste rápido para quem não sabe se tem daltonismo"
        />
        <TextLink
          label="Explorar sem perfil"
          align="center"
          onPress={() => finishOnboarding(appRoutes.home)}
        />
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  header: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hero: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: space.lg,
  },
  card: {
    width: 104,
    borderWidth: border.focus,
    borderRadius: radius.card,
    overflow: 'hidden',
    marginHorizontal: -space.xs,
  },
  cardColor: {
    height: 96,
  },
  cardLabel: {
    padding: space.sm,
  },
  step: {
    flexDirection: 'row',
    gap: space.lg,
    paddingVertical: space.md,
    borderTopWidth: 1,
  },
  stepText: {
    flex: 1,
  },
  actions: {
    gap: space.sm,
  },
})

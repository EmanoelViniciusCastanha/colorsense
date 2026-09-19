import {
  ChevronRight,
  ClipboardList,
  Crosshair,
  Eye,
  Palette,
  User,
  UserPlus,
} from 'lucide-react-native'
import { Pressable, StyleSheet, View } from 'react-native'

import { AppLogo } from '@/components/layout/app-logo'
import { Screen } from '@/components/layout/screen'
import { ActionCard } from '@/components/ui/action-card'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { CorrectionToggle } from '@/components/ui/correction-toggle'
import { Notice } from '@/components/ui/notice'
import { RangeSlider } from '@/components/ui/range-slider'
import { TextLink } from '@/components/ui/text-link'
import { TypeMark } from '@/components/ui/type-mark'
import { usePreferencesStore } from '@/features/preferences/stores/use-preferences-store'
import { useCorrectionSettings } from '@/features/profile/hooks/use-correction-settings'
import { useTheme } from '@/hooks/use-theme'
import type { TabScreenProps } from '@/router/route-types'
import { appRoutes } from '@/shared/constants/app-routes'
import { border, radius, space, touchTarget } from '@/shared/constants/theme-tokens'
import { conditionName } from '@/shared/functions/deficiency-names'

export function HomePage({ navigation }: TabScreenProps<'home'>) {
  const { colors } = useTheme()
  const { profile, update } = useCorrectionSettings()
  const lastColor = usePreferencesStore((state) => state.lastColor)

  return (
    <Screen
      header={
        <View style={styles.header}>
          <AppLogo />
          <Pressable
            onPress={() => navigation.navigate(appRoutes.profile)}
            accessibilityRole="button"
            accessibilityLabel="Abrir meu perfil"
            style={styles.iconButton}
          >
            <User color={colors.text} size={24} strokeWidth={2} />
          </Pressable>
        </View>
      }
    >
      {profile ? (
        <>
          <View
            style={[
              styles.profileRow,
              { borderColor: colors.line, backgroundColor: colors.surface },
            ]}
          >
            <TypeMark type={profile.type} />
            <View
              style={styles.flex}
              accessible
              accessibilityLabel={`Seu perfil: ${conditionName(profile.type, profile.severity)}`}
            >
              <AppText variant="label" tone="text2">
                Seu perfil
              </AppText>
              <AppText variant="bodyStrong">
                {conditionName(profile.type, profile.severity)}
              </AppText>
            </View>
            <TextLink
              label="Editar"
              accessibilityLabel="Editar perfil"
              onPress={() => navigation.navigate(appRoutes.profileForm)}
            />
          </View>
          <CorrectionToggle
            testID="correction-toggle"
            value={profile.correctionActive}
            onValueChange={(active) => update({ active })}
          />
          <RangeSlider
            testID="intensity-slider"
            label="Intensidade"
            value={profile.correctionIntensity}
            onChange={(intensity) => update({ intensity })}
            minLabel="Suave"
            maxLabel="Máxima"
            disabled={!profile.correctionActive}
            disabledHint="Ligue a correção para ajustar a intensidade."
          />
        </>
      ) : (
        <View style={styles.section}>
          <Notice kind="info" prefix="Sem perfil:">
            a correção de cores precisa do seu tipo de daltonismo. A identificação de cores funciona
            sem perfil.
          </Notice>
          <Button
            label="Criar perfil"
            icon={UserPlus}
            onPress={() => navigation.navigate(appRoutes.profileForm)}
          />
        </View>
      )}

      <View style={styles.section}>
        <ActionCard
          testID="go-identify"
          title="Identificar cor em imagem"
          description="Tire uma foto ou use a galeria"
          icon={Crosshair}
          onPress={() => navigation.navigate(appRoutes.identify)}
        />
        {lastColor ? (
          <Pressable
            onPress={() => navigation.navigate(appRoutes.identify)}
            accessibilityRole="button"
            accessibilityLabel={`Última cor identificada: ${lastColor.name}, ${lastColor.hex}`}
            style={[styles.lastColor, { borderColor: colors.line }]}
          >
            <View
              style={[
                styles.swatch,
                { backgroundColor: lastColor.hex, borderColor: colors.outline },
              ]}
            />
            <View style={styles.flex}>
              <AppText variant="meta" tone="text2">
                Última cor identificada
              </AppText>
              <AppText variant="bodyStrong">
                {lastColor.name}{' '}
                <AppText variant="code" tone="text2">
                  {lastColor.hex}
                </AppText>
              </AppText>
            </View>
            <ChevronRight color={colors.text} size={20} strokeWidth={2} />
          </Pressable>
        ) : null}
        {profile ? (
          <ActionCard
            title="Prévia da correção"
            description="Compare cores originais e corrigidas"
            icon={Palette}
            accent="neutral"
            onPress={() => navigation.navigate(appRoutes.correctionPreview)}
          />
        ) : null}
        <ActionCard
          title="Teste de triagem"
          description="Descubra se vale procurar um oftalmologista"
          icon={Eye}
          accent="neutral"
          onPress={() => navigation.navigate(appRoutes.screeningIntro)}
        />
        <ActionCard
          title="Avaliar o app"
          description="Sua opinião ajuda a pesquisa (SUS)"
          icon={ClipboardList}
          accent="neutral"
          onPress={() => navigation.navigate(appRoutes.evaluation)}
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
  iconButton: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -space.md,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderWidth: border.hairline,
    borderRadius: radius.card,
  },
  flex: {
    flex: 1,
  },
  section: {
    gap: space.md,
  },
  lastColor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: touchTarget,
    paddingVertical: space.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: radius.chip,
    borderWidth: border.hairline,
  },
})

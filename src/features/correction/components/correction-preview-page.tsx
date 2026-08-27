import { StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { ScreenHeader } from '@/components/layout/screen-header'
import { AppText } from '@/components/ui/app-text'
import { CorrectionToggle } from '@/components/ui/correction-toggle'
import { Notice } from '@/components/ui/notice'
import { RangeSlider } from '@/components/ui/range-slider'
import {
  confusablePairs,
  previewColumns,
  type PreviewColumn,
} from '@/features/correction/constants/confusable-pairs'
import { correctRgb, simulateRgb } from '@/features/correction/functions/daltonize'
import { useCorrectionSettings } from '@/features/profile/hooks/use-correction-settings'
import type { Profile } from '@/features/profile/types/profile'
import { useTheme } from '@/hooks/use-theme'
import type { RootScreenProps } from '@/router/route-types'
import { border, radius, space } from '@/shared/constants/theme-tokens'
import { hexToRgb, rgbToHex } from '@/shared/functions/color-conversion'
import { conditionName } from '@/shared/functions/deficiency-names'

function previewColor(hex: string, column: PreviewColumn, profile: Profile): string {
  const rgb = hexToRgb(hex)
  if (column === 'original') return hex
  if (column === 'simulated') return rgbToHex(simulateRgb(rgb, profile.type, profile.severity))
  return rgbToHex(
    correctRgb(rgb, {
      type: profile.type,
      severity: profile.severity,
      intensity: profile.correctionActive ? profile.correctionIntensity : 0,
    }),
  )
}

export function CorrectionPreviewPage({ navigation }: RootScreenProps<'correction-preview'>) {
  const { colors } = useTheme()
  const { profile, update } = useCorrectionSettings()
  const header = <ScreenHeader onBack={() => navigation.goBack()} overline="Prévia da correção" />

  if (!profile) {
    return (
      <Screen header={header}>
        <Notice kind="info" prefix="Sem perfil:">
          crie um perfil para ver a prévia da correção.
        </Notice>
      </Screen>
    )
  }

  return (
    <Screen header={header}>
      <View style={styles.intro}>
        <AppText variant="title1" accessibilityRole="header">
          Prévia da correção
        </AppText>
        <AppText variant="body" tone="text2">
          {`Pares de cores que costumam se confundir. "Simulação" mostra como uma pessoa com ${conditionName(
            profile.type,
            profile.severity,
          ).toLowerCase()} pode percebê-las; "Corrigida" aplica a sua correção.`}
        </AppText>
      </View>
      <CorrectionToggle
        value={profile.correctionActive}
        onValueChange={(active) => update({ active })}
      />
      <RangeSlider
        label="Intensidade"
        value={profile.correctionIntensity}
        onChange={(intensity) => update({ intensity })}
        minLabel="Suave"
        maxLabel="Máxima"
        disabled={!profile.correctionActive}
        disabledHint="Ligue a correção para ajustar a intensidade."
      />
      <View style={styles.headerRow} accessible={false}>
        <View style={styles.nameColumn} />
        {previewColumns.map((column) => (
          <AppText key={column.key} variant="label" tone="text2" style={styles.column}>
            {column.label}
          </AppText>
        ))}
      </View>
      {confusablePairs.map((pair) => (
        <View
          key={`${pair.first.name}-${pair.second.name}`}
          style={[styles.row, { borderTopColor: colors.line }]}
          accessible
          accessibilityLabel={`${pair.first.name} e ${pair.second.name}: original, simulação e corrigida.`}
        >
          <View style={styles.nameColumn}>
            <AppText variant="metaStrong">{pair.first.name}</AppText>
            <AppText variant="meta" tone="text2">
              {pair.second.name}
            </AppText>
          </View>
          {previewColumns.map((column) => (
            <View key={column.key} style={[styles.column, styles.swatches]}>
              {[pair.first.hex, pair.second.hex].map((hex) => (
                <View
                  key={hex}
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: previewColor(hex, column.key, profile),
                      borderColor: colors.outline,
                    },
                  ]}
                />
              ))}
            </View>
          ))}
        </View>
      ))}
      <Notice kind="info" prefix="Como funciona:">
        a correção redistribui a informação de cor que o seu tipo de daltonismo perde para canais
        que você percebe melhor (modelo de Machado, Oliveira e Fernandes, 2009).
      </Notice>
    </Screen>
  )
}

const styles = StyleSheet.create({
  intro: {
    gap: space.sm,
  },
  headerRow: {
    flexDirection: 'row',
    gap: space.sm,
  },
  row: {
    flexDirection: 'row',
    gap: space.sm,
    alignItems: 'center',
    paddingTop: space.md,
    borderTopWidth: 1,
  },
  nameColumn: {
    flex: 1.2,
  },
  column: {
    flex: 1,
  },
  swatches: {
    flexDirection: 'row',
    gap: 2,
  },
  swatch: {
    flex: 1,
    height: 44,
    borderRadius: radius.chip,
    borderWidth: border.hairline,
  },
})

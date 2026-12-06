import { Trash2 } from 'lucide-react-native'
import { Alert, StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { ScreenHeader } from '@/components/layout/screen-header'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { InfoRow } from '@/components/ui/info-row'
import { Notice } from '@/components/ui/notice'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { useLastScreeningStore } from '@/features/preferences/stores/use-last-screening-store'
import type { ThemePreference } from '@/features/preferences/stores/use-theme-store'
import { plateGroupNames, screeningPlates } from '@/features/screening/constants/screening-plates'
import {
  plateSourceNotice,
  screeningDisclaimer,
} from '@/features/screening/constants/screening-tips'
import { useTheme } from '@/hooks/use-theme'
import { space } from '@/shared/constants/theme-tokens'

const themeOptions: readonly { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
  { value: 'system', label: 'Sistema' },
]

export function SettingsPage() {
  const { colors, preference, setPreference } = useTheme()
  const clearScreening = useLastScreeningStore((state) => state.clear)

  const confirmErase = () => {
    Alert.alert(
      'Apagar meus dados?',
      'O resultado da última triagem será apagado deste aparelho. A correção de cores do Android continua como está. Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Apagar', style: 'destructive', onPress: clearScreening },
      ],
    )
  }

  return (
    <Screen header={<ScreenHeader overline="Ajustes" />}>
      <View style={styles.section}>
        <AppText variant="label" tone="text2" accessibilityRole="header">
          Tema
        </AppText>
        <SegmentedControl
          label="Tema do aplicativo"
          options={themeOptions}
          value={preference}
          onChange={setPreference}
        />
      </View>

      <View style={styles.section}>
        <AppText variant="label" tone="text2" accessibilityRole="header">
          Sobre o teste
        </AppText>
        <AppText variant="body">
          O teste combina quatro placas da forma reduzida do manual do teste de Ishihara com cinco
          placas geradas pelo app, uma para cada tipo de daltonismo e uma de classificação. Qualquer
          leitura diferente da esperada indica que vale fazer uma avaliação completa, e o tipo
          sugerido sai das placas lidas de outra forma.
        </AppText>
        <View style={[styles.rows, { borderTopColor: colors.line }]}>
          {screeningPlates.map((plate, index) => (
            <InfoRow
              key={plate.id}
              label={`Placa ${index + 1} · ${plateGroupNames[plate.group]}`}
              value={
                plate.source === 'ishihara'
                  ? `Ishihara nº ${plate.ishiharaNumber}`
                  : `Gerada, ${plate.spec.figures.map((figure) => figure.axis).join(' e ')}`
              }
            />
          ))}
        </View>
        <Notice kind="info" prefix="Origem das placas:">
          {plateSourceNotice}
        </Notice>
        <Notice kind="warning">{screeningDisclaimer}</Notice>
      </View>

      <View style={styles.section}>
        <AppText variant="label" tone="text2" accessibilityRole="header">
          Privacidade
        </AppText>
        <AppText variant="body">
          O ColorSense não usa internet, não tem conta e não lê a tela de outros aplicativos. Ele
          guarda no aparelho apenas o tema e o resultado da última triagem, com o tipo sugerido. O
          tipo e a intensidade da correção ficam nas configurações do próprio Android.
        </AppText>
        <Button
          variant="destructive"
          label="Apagar meus dados"
          icon={Trash2}
          onPress={confirmErase}
          testID="erase-data"
        />
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  section: {
    gap: space.md,
  },
  rows: {
    borderTopWidth: 1,
  },
})

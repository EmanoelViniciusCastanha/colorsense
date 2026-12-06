import { StyleSheet, View } from 'react-native'

import { AppText } from '@/components/ui/app-text'
import { Notice } from '@/components/ui/notice'
import { correctionGrantCommand } from '@/features/correction/functions/color-correction'
import { useTheme } from '@/hooks/use-theme'
import { appInfo } from '@/shared/constants/app-info'
import { border, radius, space } from '@/shared/constants/theme-tokens'

export function CorrectionSetup() {
  const { colors } = useTheme()
  const command = correctionGrantCommand(appInfo.packageName)

  return (
    <View style={styles.section}>
      <Notice kind="warning" prefix="Falta uma liberação:">
        o Android só deixa um app ligar a correção de cores depois de uma liberação feita uma única
        vez pelo computador, com o aparelho ligado por cabo e a depuração USB ativa. Depois dela, o
        tipo e a intensidade são controlados aqui, sem passar pelas configurações.
      </Notice>
      <AppText variant="body">No computador, com o aparelho conectado, rode:</AppText>
      <View
        style={[styles.command, { backgroundColor: colors.surface2, borderColor: colors.line }]}
        accessible
        accessibilityLabel={`Comando de liberação: ${command}`}
      >
        <AppText variant="code" selectable>
          {command}
        </AppText>
      </View>
      <AppText variant="meta" tone="text2">
        Enquanto isso, você pode ligar a correção pela tela do sistema, no botão abaixo.
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  section: {
    gap: space.md,
  },
  command: {
    padding: space.md,
    borderRadius: radius.card,
    borderWidth: border.hairline,
  },
})

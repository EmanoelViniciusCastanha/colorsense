import { StyleSheet, View } from 'react-native'

import { AppText } from '@/components/ui/app-text'
import { correctionGrantCommand } from '@/features/correction/functions/color-correction'
import { useTheme } from '@/hooks/use-theme'
import { appInfo } from '@/shared/constants/app-info'
import { border, radius, space } from '@/shared/constants/theme-tokens'

export function ComputerSetup() {
  const { colors } = useTheme()
  const command = correctionGrantCommand(appInfo.packageName)

  return (
    <View style={styles.section}>
      <AppText variant="bodyStrong" accessibilityRole="header">
        Com um computador
      </AppText>
      <AppText variant="body" tone="text2">
        Ligue o aparelho por cabo, com a depuração USB ativa, e rode uma única vez:
      </AppText>
      <View
        style={[styles.command, { backgroundColor: colors.surface2, borderColor: colors.line }]}
        accessible
        accessibilityLabel={`Comando de liberação: ${command}`}
      >
        <AppText variant="code" selectable>
          {command}
        </AppText>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  section: {
    gap: space.sm,
  },
  command: {
    padding: space.md,
    borderRadius: radius.card,
    borderWidth: border.hairline,
  },
})

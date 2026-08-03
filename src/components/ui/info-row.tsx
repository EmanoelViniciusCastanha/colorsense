import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { useTheme } from '@/hooks/use-theme'
import { space } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'

type Props = {
  readonly label: string
  readonly value: string
  readonly action?: ReactNode
}

export function InfoRow({ label, value, action }: Props) {
  const { colors } = useTheme()
  return (
    <View style={[styles.row, { borderBottomColor: colors.line }]}>
      <View style={styles.texts} accessible accessibilityLabel={`${label}: ${value}`}>
        <AppText variant="label" tone="text2">
          {label}
        </AppText>
        <AppText variant="bodyStrong">{value}</AppText>
      </View>
      {action}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.md,
    borderBottomWidth: 1,
  },
  texts: {
    flex: 1,
    gap: 2,
  },
})

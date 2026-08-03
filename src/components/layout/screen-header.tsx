import { ArrowLeft } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { useTheme } from '@/hooks/use-theme'
import { space, touchTarget } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'

type Props = {
  readonly title?: string
  readonly overline?: string
  readonly onBack?: () => void
  readonly right?: ReactNode
}

export function ScreenHeader({ title, overline, onBack, right }: Props) {
  const { colors } = useTheme()
  return (
    <View style={styles.row}>
      {onBack ? (
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          hitSlop={4}
          style={styles.back}
        >
          <ArrowLeft color={colors.text} size={24} strokeWidth={2} />
        </Pressable>
      ) : null}
      {title ? (
        <AppText variant="title2" accessibilityRole="header" style={styles.title}>
          {title}
        </AppText>
      ) : (
        <View style={styles.title} />
      )}
      {overline ? (
        <AppText variant="label" tone="text2">
          {overline}
        </AppText>
      ) : null}
      {right}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  back: {
    width: touchTarget,
    height: touchTarget,
    marginLeft: -space.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
  },
})

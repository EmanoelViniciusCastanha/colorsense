import { ArrowLeft } from 'lucide-react-native'
import { Pressable, StyleSheet, View } from 'react-native'
import { useTheme } from '@/hooks/use-theme'
import { space, touchTarget } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'

type Props = {
  readonly overline?: string
  readonly onBack?: () => void
}

export function ScreenHeader({ overline, onBack }: Props) {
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
      <View style={styles.spacer} />
      {overline ? (
        <AppText variant="label" tone="text2">
          {overline}
        </AppText>
      ) : null}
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
  spacer: {
    flex: 1,
  },
})

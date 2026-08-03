import { Check } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { useTheme } from '@/hooks/use-theme'
import { border, radius, space, touchTarget } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'

type Props = {
  readonly title: string
  readonly description?: string
  readonly selected: boolean
  readonly onPress: () => void
  readonly leading?: ReactNode
  readonly compact?: boolean
  readonly accessibilityHint?: string
  readonly testID?: string
}

export function ChoiceCard({
  title,
  description,
  selected,
  onPress,
  leading,
  compact = false,
  accessibilityHint,
  testID,
}: Props) {
  const { colors } = useTheme()
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, selected }}
      accessibilityLabel={description ? `${title}. ${description}` : title}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [
        styles.card,
        compact && styles.compact,
        {
          backgroundColor: colors.surface,
          borderColor: selected ? colors.ink : colors.line,
          borderWidth: selected ? border.selected : border.hairline,
          padding: selected ? (compact ? space.md : space.lg) - 1.5 : compact ? space.md : space.lg,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      {leading ? <View style={styles.leading}>{leading}</View> : null}
      <View style={styles.body}>
        <AppText variant="bodyStrong">{title}</AppText>
        {description ? (
          <AppText variant="body" tone="text2">
            {description}
          </AppText>
        ) : null}
        {selected && !compact ? (
          <AppText variant="label" style={styles.selectedLabel}>
            ✓ Selecionado
          </AppText>
        ) : null}
      </View>
      <View
        accessible={false}
        style={[
          styles.radio,
          selected
            ? { backgroundColor: colors.ink, borderColor: colors.ink }
            : { borderColor: colors.outline, backgroundColor: colors.surface },
        ]}
      >
        {selected ? <Check color={colors.onInk} size={16} strokeWidth={3} /> : null}
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.md,
    borderRadius: radius.card,
    minHeight: touchTarget,
  },
  compact: {
    alignItems: 'center',
  },
  leading: {
    paddingTop: 2,
  },
  body: {
    flex: 1,
    gap: space.xs,
  },
  selectedLabel: {
    marginTop: space.xs,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

import { Check } from 'lucide-react-native'
import { Pressable, StyleSheet, View } from 'react-native'
import { useTheme } from '@/hooks/use-theme'
import { border, radius, space, touchTarget } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'

export type SegmentOption<T extends string> = {
  readonly value: T
  readonly label: string
}

type Props<T extends string> = {
  readonly label: string
  readonly options: readonly SegmentOption<T>[]
  readonly value: T
  readonly onChange: (value: T) => void
}

export function SegmentedControl<T extends string>({ label, options, value, onChange }: Props<T>) {
  const { colors } = useTheme()
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[styles.group, { borderColor: colors.outline }]}
    >
      {options.map((option, index) => {
        const selected = option.value === value
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected, selected }}
            style={[
              styles.segment,
              index > 0 && { borderLeftWidth: border.hairline, borderLeftColor: colors.outline },
              { backgroundColor: selected ? colors.ink : colors.surface },
            ]}
          >
            {selected ? (
              <Check color={colors.onInk} size={16} strokeWidth={3} accessible={false} />
            ) : null}
            <AppText variant="bodyStrong" tone={selected ? 'onInk' : 'text'}>
              {option.label}
            </AppText>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    borderWidth: border.control,
    borderRadius: radius.control,
    overflow: 'hidden',
  },
  segment: {
    flex: 1,
    minHeight: touchTarget,
    flexDirection: 'row',
    gap: space.xs,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.sm,
    paddingVertical: space.sm,
    flexWrap: 'wrap',
  },
})

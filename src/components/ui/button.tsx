import type { LucideIcon } from 'lucide-react-native'
import { useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native'
import { useTheme } from '@/hooks/use-theme'
import { buttonHeight, border, radius, space } from '@/shared/constants/theme-tokens'
import { AppText, type TextTone } from '@/components/ui/app-text'

export type ButtonVariant = 'primary' | 'secondary' | 'destructive'

type Props = {
  readonly label: string
  readonly onPress: () => void
  readonly variant?: ButtonVariant
  readonly icon?: LucideIcon
  readonly trailingIcon?: LucideIcon
  readonly disabled?: boolean
  readonly loading?: boolean
  readonly compact?: boolean
  readonly accessibilityHint?: string
  readonly accessibilityLabel?: string
  readonly testID?: string
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon: Icon,
  trailingIcon: TrailingIcon,
  disabled = false,
  loading = false,
  compact = false,
  accessibilityHint,
  accessibilityLabel,
  testID,
}: Props) {
  const { colors } = useTheme()
  const [focused, setFocused] = useState(false)
  const inactive = disabled || loading

  const palette = (() => {
    if (inactive) {
      return {
        background: 'transparent',
        borderColor: colors.outline,
        tone: 'text2' as const,
        borderStyle: 'dashed' as const,
      }
    }
    switch (variant) {
      case 'primary':
        return {
          background: colors.ink,
          borderColor: colors.ink,
          tone: 'onInk' as const,
          borderStyle: 'solid' as const,
        }
      case 'secondary':
        return {
          background: colors.surface,
          borderColor: colors.outline,
          tone: 'text' as const,
          borderStyle: 'solid' as const,
        }
      case 'destructive':
        return {
          background: colors.surface,
          borderColor: colors.danger,
          tone: 'danger' as const,
          borderStyle: 'solid' as const,
        }
    }
  })()
  const tone: TextTone = palette.tone
  const iconColor = colors[tone]

  return (
    <View
      style={[
        styles.focusRing,
        { borderColor: focused ? colors.blue : 'transparent' },
        compact && styles.compactRing,
      ]}
    >
      <Pressable
        testID={testID}
        onPress={onPress}
        disabled={inactive}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: inactive, busy: loading }}
        style={({ pressed }) => [
          styles.button,
          compact && styles.compact,
          {
            backgroundColor: palette.background,
            borderColor: palette.borderColor,
            borderStyle: palette.borderStyle,
            borderWidth: variant === 'primary' && !inactive ? 0 : border.control,
            opacity: pressed ? 0.82 : 1,
            justifyContent:
              TrailingIcon && !compact ? 'space-between' : compact ? 'center' : 'flex-start',
          },
        ]}
      >
        <View style={styles.content}>
          {loading ? (
            <ActivityIndicator color={iconColor} />
          ) : Icon ? (
            <Icon color={iconColor} size={20} strokeWidth={2} accessible={false} />
          ) : null}
          <AppText variant="bodyStrong" tone={tone} style={styles.label}>
            {label}
          </AppText>
        </View>
        {TrailingIcon ? (
          <TrailingIcon color={iconColor} size={20} strokeWidth={2} accessible={false} />
        ) : null}
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  focusRing: {
    borderWidth: border.focus,
    borderRadius: radius.control + 4,
    padding: 2,
    alignSelf: 'stretch',
  },
  compactRing: {
    flex: 1,
  },
  button: {
    minHeight: buttonHeight,
    borderRadius: radius.control,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  compact: {
    minHeight: 48,
    paddingHorizontal: space.md,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    flexShrink: 1,
  },
  label: {
    flexShrink: 1,
  },
})

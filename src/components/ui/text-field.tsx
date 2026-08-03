import { CircleX } from 'lucide-react-native'
import { useState } from 'react'
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native'
import { useTheme } from '@/hooks/use-theme'
import {
  buttonHeight,
  maxFontScale,
  border,
  radius,
  space,
  typography,
} from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'

type Props = Omit<TextInputProps, 'style'> & {
  readonly label: string
  readonly error?: string | null
  readonly hint?: string
  readonly large?: boolean
}

export function TextField({
  label,
  error,
  hint,
  large = false,
  onFocus,
  onBlur,
  ...inputProps
}: Props) {
  const { colors } = useTheme()
  const [focused, setFocused] = useState(false)
  const hasError = Boolean(error)
  const borderColor = hasError ? colors.danger : focused ? colors.blue : colors.outline
  const accessibilityLabel = [label, hint, hasError ? `Erro: ${error}` : null]
    .filter(Boolean)
    .join('. ')

  return (
    <View style={styles.container}>
      <AppText variant="bodyStrong" accessible={false}>
        {label}
      </AppText>
      {hint ? (
        <AppText variant="meta" tone="text2" accessible={false}>
          {hint}
        </AppText>
      ) : null}
      <View
        style={[
          styles.ring,
          { borderColor: focused && !hasError ? colors.blueTint : 'transparent' },
        ]}
      >
        <TextInput
          allowFontScaling
          maxFontSizeMultiplier={maxFontScale}
          placeholderTextColor={colors.text2}
          accessibilityLabel={accessibilityLabel}
          onFocus={(event) => {
            setFocused(true)
            onFocus?.(event)
          }}
          onBlur={(event) => {
            setFocused(false)
            onBlur?.(event)
          }}
          style={[
            large ? typography.title1 : typography.body,
            styles.input,
            {
              color: colors.text,
              backgroundColor: colors.surface,
              borderColor,
              borderWidth: focused || hasError ? border.focus : border.hairline,
              minHeight: large ? 72 : buttonHeight,
            },
          ]}
          {...inputProps}
        />
      </View>
      {hasError ? (
        <View style={styles.error} accessibilityLiveRegion="polite">
          <CircleX color={colors.danger} size={18} strokeWidth={2} accessible={false} />
          <AppText variant="metaStrong" tone="danger" style={styles.errorText}>
            {`Erro: ${error}`}
          </AppText>
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: space.sm,
  },
  ring: {
    borderWidth: 3,
    borderRadius: radius.control + 3,
    margin: -3,
  },
  input: {
    borderRadius: radius.control,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  errorText: {
    flexShrink: 1,
  },
})

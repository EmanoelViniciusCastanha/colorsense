import { Pressable, StyleSheet } from 'react-native'
import { touchTarget } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'

type Props = {
  readonly label: string
  readonly onPress: () => void
  readonly accessibilityLabel?: string
  readonly accessibilityHint?: string
  readonly align?: 'start' | 'center' | 'end'
}

export function TextLink({
  label,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  align = 'start',
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      hitSlop={8}
      style={({ pressed }) => [
        styles.link,
        {
          alignSelf: align === 'start' ? 'flex-start' : align === 'end' ? 'flex-end' : 'center',
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <AppText variant="bodyStrong" style={styles.text}>
        {label}
      </AppText>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  link: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    justifyContent: 'center',
  },
  text: {
    textDecorationLine: 'underline',
  },
})

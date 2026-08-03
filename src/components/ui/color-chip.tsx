import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Rgb } from '@/shared/types/color'
import { useTheme } from '@/hooks/use-theme'
import { border, radius, space } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'

type Props = {
  readonly name: string
  readonly description: string
  readonly hex: string
  readonly rgb: Rgb
  readonly label?: string
  readonly children?: ReactNode
}

export function ColorChip({
  name,
  description,
  hex,
  rgb,
  label = 'Cor identificada',
  children,
}: Props) {
  const { colors } = useTheme()
  const spoken = `${label}: ${name}. ${description}. Código ${hex.split('').join(' ')}.`
  return (
    <View style={[styles.card, { borderColor: colors.outline, backgroundColor: colors.surface }]}>
      <View
        accessible={false}
        style={[styles.swatch, { backgroundColor: hex, borderBottomColor: colors.outline }]}
      />
      <View style={styles.body}>
        <View
          accessible
          accessibilityLabel={spoken}
          accessibilityLiveRegion="polite"
          accessibilityRole="text"
          style={styles.texts}
        >
          <AppText variant="label" tone="text2">
            {label}
          </AppText>
          <AppText variant="colorName">{name}</AppText>
          <AppText variant="body" tone="text2">
            {description}
          </AppText>
          <AppText variant="code" tone="text">
            {`HEX ${hex}  |  RGB ${rgb.r} ${rgb.g} ${rgb.b}`}
          </AppText>
        </View>
        {children ? <View style={styles.actions}>{children}</View> : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderWidth: border.control,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  swatch: {
    height: 72,
    borderBottomWidth: border.hairline,
  },
  body: {
    padding: space.lg,
    gap: space.lg,
  },
  texts: {
    gap: space.xs,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
})

import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { space } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'

type Props = {
  readonly number?: string
  readonly title: string
  readonly aside?: ReactNode
}

export function SectionTitle({ number, title, aside }: Props) {
  return (
    <View style={styles.row}>
      {number ? (
        <AppText variant="label" tone="text2" accessible={false}>
          {number}
        </AppText>
      ) : null}
      <AppText variant="section" accessibilityRole="header" style={styles.title}>
        {title}
      </AppText>
      {aside}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space.sm,
    flexWrap: 'wrap',
  },
  title: {
    flexShrink: 1,
    flexGrow: 1,
  },
})

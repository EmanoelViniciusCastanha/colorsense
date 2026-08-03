import { StyleSheet, View } from 'react-native'
import { space } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'
import { SliderTrack } from '@/components/ui/slider-track'

type Props = {
  readonly label: string
  readonly value: number
  readonly onChange: (value: number) => void
  readonly onCommit?: (value: number) => void
  readonly minLabel: string
  readonly maxLabel: string
  readonly disabled?: boolean
  readonly disabledHint?: string
  readonly testID?: string
}

export function RangeSlider({
  label,
  value,
  onChange,
  onCommit,
  minLabel,
  maxLabel,
  disabled = false,
  disabledHint,
  testID,
}: Props) {
  const percent = Math.round(value * 100)
  return (
    <View style={styles.container}>
      <View style={styles.header} accessible={false}>
        <AppText variant="bodyStrong" style={styles.flex}>
          {label}
        </AppText>
        <AppText variant="title2" tone={disabled ? 'text2' : 'text'}>
          {`${percent}%`}
        </AppText>
      </View>
      <SliderTrack
        testID={testID}
        value={value}
        min={0}
        max={1}
        step={0.1}
        ticks={11}
        onChange={onChange}
        onCommit={onCommit}
        disabled={disabled}
        accessibilityLabel={label}
        accessibilityValueText={`${percent}%`}
        accessibilityHint={disabled ? disabledHint : 'Deslize para cima ou para baixo para ajustar'}
      />
      <View style={styles.header} accessible={false}>
        <AppText variant="meta" tone="text2" style={styles.flex}>
          {minLabel}
        </AppText>
        <AppText variant="meta" tone="text2">
          {maxLabel}
        </AppText>
      </View>
      {disabled && disabledHint ? (
        <AppText variant="meta" tone="text2">
          {disabledHint}
        </AppText>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: space.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  flex: {
    flex: 1,
  },
})

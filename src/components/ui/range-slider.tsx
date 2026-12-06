import { StyleSheet, View } from 'react-native'
import { space } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'
import { SliderTrack } from '@/components/ui/slider-track'

type Props = {
  readonly label: string
  readonly value: number
  readonly min: number
  readonly max: number
  readonly step: number
  readonly formatValue: (value: number) => string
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
  min,
  max,
  step,
  formatValue,
  onChange,
  onCommit,
  minLabel,
  maxLabel,
  disabled = false,
  disabledHint,
  testID,
}: Props) {
  const valueText = formatValue(value)
  return (
    <View style={styles.container}>
      <View style={styles.header} accessible={false}>
        <AppText variant="bodyStrong" style={styles.flex}>
          {label}
        </AppText>
        <AppText variant="title2" tone={disabled ? 'text2' : 'text'}>
          {valueText}
        </AppText>
      </View>
      <SliderTrack
        testID={testID}
        value={value}
        min={min}
        max={max}
        step={step}
        ticks={Math.round((max - min) / step) + 1}
        onChange={onChange}
        onCommit={onCommit}
        disabled={disabled}
        accessibilityLabel={label}
        accessibilityValueText={valueText}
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

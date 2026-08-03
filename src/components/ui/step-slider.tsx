import { StyleSheet, View } from 'react-native'
import { space } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'
import { SliderTrack } from '@/components/ui/slider-track'

type Props = {
  readonly label: string
  readonly steps: readonly string[]
  readonly index: number
  readonly onChange: (index: number) => void
  readonly valueDescription?: string
  readonly testID?: string
}

export function StepSlider({ label, steps, index, onChange, valueDescription, testID }: Props) {
  const current = steps[index] ?? ''
  return (
    <View style={styles.container}>
      <SliderTrack
        testID={testID}
        value={index}
        min={0}
        max={Math.max(1, steps.length - 1)}
        step={1}
        ticks={steps.length}
        onChange={(value) => onChange(Math.round(value))}
        accessibilityLabel={label}
        accessibilityValueText={valueDescription ? `${current}. ${valueDescription}` : current}
      />
      <View style={styles.labels} accessible={false}>
        {steps.map((step, position) => (
          <AppText
            key={step}
            variant={position === index ? 'metaStrong' : 'meta'}
            tone={position === index ? 'text' : 'text2'}
            style={[
              styles.stepLabel,
              position === 0 && styles.first,
              position === steps.length - 1 && styles.last,
            ]}
          >
            {step}
          </AppText>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: space.xs,
  },
  labels: {
    flexDirection: 'row',
  },
  stepLabel: {
    flex: 1,
    textAlign: 'center',
  },
  first: {
    textAlign: 'left',
  },
  last: {
    textAlign: 'right',
  },
})

import { useRef, useState } from 'react'
import {
  StyleSheet,
  View,
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native'
import { useTheme } from '@/hooks/use-theme'
import { border, radius, touchTarget } from '@/shared/constants/theme-tokens'

type Props = {
  readonly value: number
  readonly min: number
  readonly max: number
  readonly step: number
  readonly ticks: number
  readonly onChange: (value: number) => void
  readonly onCommit?: (value: number) => void
  readonly disabled?: boolean
  readonly accessibilityLabel: string
  readonly accessibilityValueText: string
  readonly accessibilityHint?: string
  readonly testID?: string
}

const thumbWidth = 26
const thumbHeight = 32
const trackHeight = touchTarget + 8

export function snapToStep(value: number, min: number, max: number, step: number): number {
  const snapped = Math.round((value - min) / step) * step + min
  return Math.min(max, Math.max(min, Number(snapped.toFixed(6))))
}

type Drag = {
  readonly startLocationX: number
  readonly startPageX: number
}

export function SliderTrack({
  value,
  min,
  max,
  step,
  ticks,
  onChange,
  onCommit,
  disabled = false,
  accessibilityLabel,
  accessibilityValueText,
  accessibilityHint,
  testID,
}: Props) {
  const { colors } = useTheme()
  const [width, setWidth] = useState(0)
  const drag = useRef<Drag | null>(null)

  const usable = Math.max(1, width - thumbWidth)
  const fraction = max === min ? 0 : (value - min) / (max - min)

  const valueAt = (x: number) => {
    const ratio = (x - thumbWidth / 2) / usable
    return snapToStep(min + ratio * (max - min), min, max, step)
  }

  const update = (next: number) => {
    if (next !== value) onChange(next)
  }

  const positionOf = (event: GestureResponderEvent) => {
    const current = drag.current
    if (!current) return event.nativeEvent.locationX
    return current.startLocationX + (event.nativeEvent.pageX - current.startPageX)
  }

  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)

  const onAccessibilityAction = (event: AccessibilityActionEvent) => {
    if (disabled) return
    const direction =
      event.nativeEvent.actionName === 'increment'
        ? 1
        : event.nativeEvent.actionName === 'decrement'
          ? -1
          : 0
    if (direction === 0) return
    const next = snapToStep(value + direction * step, min, max, step)
    onChange(next)
    onCommit?.(next)
  }

  const fillColor = disabled ? colors.outline : colors.blue

  return (
    <View
      testID={testID}
      onLayout={onLayout}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      accessibilityValue={{ min, max, now: value, text: accessibilityValueText }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={onAccessibilityAction}
      onStartShouldSetResponder={() => !disabled}
      onMoveShouldSetResponder={() => !disabled}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(event) => {
        drag.current = {
          startLocationX: event.nativeEvent.locationX,
          startPageX: event.nativeEvent.pageX,
        }
        update(valueAt(event.nativeEvent.locationX))
      }}
      onResponderMove={(event) => update(valueAt(positionOf(event)))}
      onResponderRelease={(event) => {
        const next = valueAt(positionOf(event))
        drag.current = null
        update(next)
        onCommit?.(next)
      }}
      onResponderTerminate={() => {
        drag.current = null
      }}
      style={styles.container}
    >
      <View
        pointerEvents="none"
        style={[
          styles.rail,
          { backgroundColor: colors.line, left: thumbWidth / 2, right: thumbWidth / 2 },
        ]}
      >
        <View style={[styles.fill, { width: `${fraction * 100}%`, backgroundColor: fillColor }]} />
      </View>
      {width > 0
        ? Array.from({ length: ticks }, (_, index) => (
            <View
              key={index}
              pointerEvents="none"
              style={[
                styles.tick,
                {
                  left: thumbWidth / 2 + (usable * index) / Math.max(1, ticks - 1) - 1,
                  backgroundColor: colors.outline,
                },
              ]}
            />
          ))
        : null}
      {width > 0 ? (
        <View
          pointerEvents="none"
          style={[
            styles.thumb,
            {
              left: usable * fraction,
              backgroundColor: colors.surface,
              borderColor: disabled ? colors.outline : colors.ink,
              borderStyle: disabled ? 'dashed' : 'solid',
            },
          ]}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    height: trackHeight,
    justifyContent: 'center',
  },
  rail: {
    position: 'absolute',
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: {
    height: 4,
  },
  tick: {
    position: 'absolute',
    top: trackHeight / 2 + 9,
    width: 2,
    height: 8,
    borderRadius: 1,
  },
  thumb: {
    position: 'absolute',
    width: thumbWidth,
    height: thumbHeight,
    borderRadius: radius.thumb,
    borderWidth: border.focus,
  },
})

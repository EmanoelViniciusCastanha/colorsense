import { Check, Minus } from 'lucide-react-native'
import { Pressable, StyleSheet, View } from 'react-native'
import { useTheme } from '@/hooks/use-theme'
import { border, space, touchTarget } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'

type TrackProps = {
  readonly value: boolean
  readonly scale?: number
}

export function SwitchTrack({ value, scale = 1 }: TrackProps) {
  const { colors } = useTheme()
  const width = 56 * scale
  const height = 32 * scale
  const thumb = 24 * scale
  return (
    <View
      accessible={false}
      style={[
        styles.track,
        {
          width,
          height,
          borderRadius: height / 2,
          backgroundColor: value ? colors.blue : colors.surface,
          borderColor: value ? colors.blue : colors.outline,
          borderStyle: value ? 'solid' : 'dashed',
          alignItems: value ? 'flex-end' : 'flex-start',
          paddingHorizontal: (height - thumb) / 2 - border.control,
        },
      ]}
    >
      <View
        style={[
          styles.thumb,
          {
            width: thumb,
            height: thumb,
            borderRadius: thumb / 2,
            backgroundColor: value ? colors.onBlue : colors.surface,
            borderColor: value ? colors.onBlue : colors.outline,
          },
        ]}
      >
        {value ? (
          <Check color={colors.blue} size={14 * scale} strokeWidth={3} />
        ) : (
          <Minus color={colors.outline} size={14 * scale} strokeWidth={3} />
        )}
      </View>
    </View>
  )
}

type Props = {
  readonly label: string
  readonly value: boolean
  readonly onValueChange: (value: boolean) => void
  readonly description?: string
  readonly testID?: string
}

export function SwitchRow({ label, value, onValueChange, description, testID }: Props) {
  return (
    <Pressable
      testID={testID}
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={description}
      accessibilityState={{ checked: value }}
      accessibilityValue={{ text: value ? 'Ligado' : 'Desligado' }}
      style={styles.row}
    >
      <View style={styles.texts}>
        <AppText variant="body">{label}</AppText>
        <AppText variant="meta" tone="text2">
          {value ? 'Ligado' : 'Desligado'}
          {description ? ` · ${description}` : ''}
        </AppText>
      </View>
      <SwitchTrack value={value} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  track: {
    borderWidth: border.control,
    justifyContent: 'center',
  },
  thumb: {
    borderWidth: border.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    minHeight: touchTarget,
    paddingVertical: space.sm,
  },
  texts: {
    flex: 1,
  },
})

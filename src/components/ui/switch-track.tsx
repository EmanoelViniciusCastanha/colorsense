import { Check, Minus } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'
import { useTheme } from '@/hooks/use-theme'
import { border } from '@/shared/constants/theme-tokens'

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
})

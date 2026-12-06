import { Pressable, StyleSheet, View } from 'react-native'
import { useTheme } from '@/hooks/use-theme'
import { border, radius, space } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'
import { SwitchTrack } from '@/components/ui/switch-track'

type Props = {
  readonly label: string
  readonly value: boolean
  readonly onValueChange: (value: boolean) => void
  readonly testID?: string
}

export function FeatureToggle({ label, value, onValueChange, testID }: Props) {
  const { colors } = useTheme()
  const state = value ? 'Ligada' : 'Desligada'
  return (
    <Pressable
      testID={testID}
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      accessibilityValue={{ text: state }}
      accessibilityHint={value ? 'Toque duas vezes para desligar' : 'Toque duas vezes para ligar'}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: value ? colors.blueTint : colors.surface,
          borderColor: value ? colors.blue : colors.outline,
          borderStyle: value ? 'solid' : 'dashed',
          borderWidth: value ? border.focus : border.control,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View style={styles.texts}>
        <AppText variant="label" tone="text2">
          {label}
        </AppText>
        <AppText variant="display">{state}</AppText>
        <AppText variant="meta" tone="text2">
          {value ? 'Toque para desligar' : 'Toque para ligar'}
        </AppText>
      </View>
      <SwitchTrack value={value} scale={1.35} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    padding: space.xl,
    borderRadius: radius.cardLg,
    minHeight: 120,
  },
  texts: {
    flex: 1,
    gap: space.xs,
  },
})

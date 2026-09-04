import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, type LucideIcon } from 'lucide-react-native'
import { Pressable, StyleSheet, View } from 'react-native'

import type { Direction } from '@/features/identification/types/color-identification'
import { useTheme } from '@/hooks/use-theme'
import { border, radius, space, touchTarget } from '@/shared/constants/theme-tokens'

interface ExplorePadProps {
  onMove: (direction: Direction) => void
}

interface PadButtonProps {
  label: string
  icon: LucideIcon
  onPress: () => void
}

function PadButton({ label, icon: Icon, onPress }: PadButtonProps) {
  const { colors } = useTheme()

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.button,
        {
          borderColor: colors.outline,
          backgroundColor: colors.surface,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Icon color={colors.text} size={24} strokeWidth={2} />
    </Pressable>
  )
}

export function ExplorePad({ onMove }: ExplorePadProps) {
  return (
    <View style={styles.pad} accessibilityLabel="Controles de exploração">
      <PadButton label="Mover para cima" icon={ArrowUp} onPress={() => onMove('up')} />
      <View style={styles.row}>
        <PadButton label="Mover para a esquerda" icon={ArrowLeft} onPress={() => onMove('left')} />
        <PadButton label="Mover para baixo" icon={ArrowDown} onPress={() => onMove('down')} />
        <PadButton label="Mover para a direita" icon={ArrowRight} onPress={() => onMove('right')} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  pad: {
    alignItems: 'center',
    gap: space.sm,
  },
  row: {
    flexDirection: 'row',
    gap: space.sm,
  },
  button: {
    width: touchTarget + 8,
    height: touchTarget + 8,
    borderRadius: radius.control,
    borderWidth: border.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

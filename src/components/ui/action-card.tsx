import { ArrowRight, type LucideIcon } from 'lucide-react-native'
import { Pressable, StyleSheet, View } from 'react-native'
import { useTheme } from '@/hooks/use-theme'
import { border, radius, space, touchTarget } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'

type Props = {
  readonly title: string
  readonly description: string
  readonly icon: LucideIcon
  readonly onPress: () => void
  readonly accent?: 'amber' | 'neutral'
  readonly testID?: string
}

export function ActionCard({
  title,
  description,
  icon: Icon,
  onPress,
  accent = 'amber',
  testID,
}: Props) {
  const { colors } = useTheme()
  const amber = accent === 'amber'
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${description}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.outline,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.icon,
          amber
            ? { backgroundColor: colors.amber }
            : {
                backgroundColor: colors.surface2,
                borderColor: colors.outline,
                borderWidth: border.hairline,
              },
        ]}
      >
        <Icon
          color={amber ? colors.onAmber : colors.text}
          size={24}
          strokeWidth={2}
          accessible={false}
        />
      </View>
      <View style={styles.body}>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="meta" tone="text2">
          {description}
        </AppText>
      </View>
      <ArrowRight color={colors.text} size={22} strokeWidth={2} accessible={false} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    padding: space.lg,
    borderRadius: radius.card,
    borderWidth: border.control,
    minHeight: touchTarget,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 2,
  },
})

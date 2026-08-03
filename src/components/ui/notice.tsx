import { CircleX, Info, TriangleAlert } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'
import { useTheme } from '@/hooks/use-theme'
import { border, radius, space } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'

export type NoticeKind = 'info' | 'warning' | 'error'

type Props = {
  readonly kind: NoticeKind
  readonly children: string
  readonly prefix?: string
  readonly live?: boolean
}

const noticePrefixes: Record<NoticeKind, string> = {
  info: 'Dica:',
  warning: 'Importante:',
  error: 'Erro:',
}

export function Notice({ kind, children, prefix, live = false }: Props) {
  const { colors } = useTheme()
  const Icon = kind === 'info' ? Info : kind === 'warning' ? TriangleAlert : CircleX
  const iconColor =
    kind === 'info' ? colors.blue : kind === 'warning' ? colors.amberText : colors.danger
  const label = prefix ?? noticePrefixes[kind]
  return (
    <View
      accessible
      accessibilityRole={kind === 'info' ? 'text' : 'alert'}
      accessibilityLabel={`${label} ${children}`}
      accessibilityLiveRegion={live ? 'polite' : 'none'}
      style={[
        styles.container,
        kind === 'warning' && {
          borderWidth: border.control,
          borderColor: colors.amber,
          backgroundColor: colors.surface,
          padding: space.lg,
          borderRadius: radius.card,
        },
      ]}
    >
      <Icon color={iconColor} size={20} strokeWidth={2} style={styles.icon} />
      <AppText variant="body" tone={kind === 'error' ? 'danger' : 'text'} style={styles.text}>
        <AppText variant="bodyStrong" tone={kind === 'error' ? 'danger' : 'text'}>
          {label}
        </AppText>{' '}
        {children}
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: space.md,
    alignItems: 'flex-start',
  },
  icon: {
    marginTop: 2,
  },
  text: {
    flex: 1,
  },
})

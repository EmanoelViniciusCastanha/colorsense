import { Crosshair } from 'lucide-react-native'
import { StyleSheet, View } from 'react-native'

import { AppText } from '@/components/ui/app-text'
import { useTheme } from '@/hooks/use-theme'
import { border, radius, space } from '@/shared/constants/theme-tokens'

interface EmptyPhotoFrameProps {
  loading: boolean
}

const cornerSize = 28

export function EmptyPhotoFrame({ loading }: EmptyPhotoFrameProps) {
  const { colors } = useTheme()
  const cornerColor = { borderColor: colors.text }

  return (
    <View style={[styles.frame, { backgroundColor: colors.surface2, borderColor: colors.line }]}>
      <View style={[styles.corner, styles.topLeft, cornerColor]} />
      <View style={[styles.corner, styles.topRight, cornerColor]} />
      <View style={[styles.corner, styles.bottomLeft, cornerColor]} />
      <View style={[styles.corner, styles.bottomRight, cornerColor]} />
      <Crosshair color={colors.text} size={32} strokeWidth={2} accessible={false} />
      <AppText variant="bodyStrong">{loading ? 'Abrindo imagem…' : 'Nenhuma imagem ainda'}</AppText>
      <AppText variant="meta" tone="text2" style={styles.center}>
        Escolha uma foto. Depois, toque em um ponto para saber o nome da cor.
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  frame: {
    aspectRatio: 3 / 4,
    maxHeight: 420,
    width: '100%',
    borderRadius: radius.card,
    borderWidth: border.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    padding: space.xxl,
  },
  center: {
    textAlign: 'center',
  },
  corner: {
    position: 'absolute',
    width: cornerSize,
    height: cornerSize,
  },
  topLeft: { top: space.lg, left: space.lg, borderTopWidth: 2, borderLeftWidth: 2 },
  topRight: { top: space.lg, right: space.lg, borderTopWidth: 2, borderRightWidth: 2 },
  bottomLeft: { bottom: space.lg, left: space.lg, borderBottomWidth: 2, borderLeftWidth: 2 },
  bottomRight: { bottom: space.lg, right: space.lg, borderBottomWidth: 2, borderRightWidth: 2 },
})

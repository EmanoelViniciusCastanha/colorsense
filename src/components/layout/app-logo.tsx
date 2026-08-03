import { StyleSheet, View } from 'react-native'
import { useTheme } from '@/hooks/use-theme'
import { space } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'

export function AppLogo() {
  const { colors } = useTheme()
  return (
    <View style={styles.row} accessible accessibilityRole="header" accessibilityLabel="ColorSense">
      <View style={[styles.logo, { borderColor: colors.ink }]} accessible={false}>
        <View style={[styles.half, { backgroundColor: colors.blue }]} />
        <View style={[styles.half, { backgroundColor: colors.amber }]} />
      </View>
      <AppText variant="bodyStrong">ColorSense</AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  logo: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: 2,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  half: {
    flex: 1,
  },
})

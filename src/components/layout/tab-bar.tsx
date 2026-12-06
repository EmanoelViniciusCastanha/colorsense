import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import { House, Settings, SlidersHorizontal, type LucideIcon } from 'lucide-react-native'
import { Pressable, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '@/hooks/use-theme'
import { contentMaxWidth, space, touchTarget } from '@/shared/constants/theme-tokens'
import { AppText } from '@/components/ui/app-text'

const tabIcons: Record<string, LucideIcon> = {
  home: House,
  correction: SlidersHorizontal,
  settings: Settings,
}

const tabLabels: Record<string, string> = {
  home: 'Início',
  correction: 'Correção',
  settings: 'Ajustes',
}

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        {
          backgroundColor: colors.bg,
          borderTopColor: colors.line,
          paddingBottom: Math.max(insets.bottom, space.sm),
        },
      ]}
    >
      <View style={styles.inner}>
        {state.routes.map((route, index) => {
          const focused = state.index === index
          const Icon = tabIcons[route.name] ?? House
          const label = tabLabels[route.name] ?? route.name
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            })
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params)
            }
          }
          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: focused }}
              style={styles.tab}
            >
              <View
                style={[
                  styles.indicator,
                  { backgroundColor: focused ? colors.ink : 'transparent' },
                ]}
              />
              <Icon
                color={focused ? colors.text : colors.text2}
                fill={focused && route.name === 'home' ? colors.text : 'none'}
                size={24}
                strokeWidth={focused ? 2.5 : 2}
                accessible={false}
              />
              <AppText variant={focused ? 'metaStrong' : 'tab'} tone={focused ? 'text' : 'text2'}>
                {label}
              </AppText>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    borderTopWidth: 1,
  },
  inner: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: contentMaxWidth,
    alignSelf: 'center',
  },
  tab: {
    flex: 1,
    minHeight: touchTarget + 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingBottom: space.xs,
  },
  indicator: {
    position: 'absolute',
    top: 0,
    width: 48,
    height: 3,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
})

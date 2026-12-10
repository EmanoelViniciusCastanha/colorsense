import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { DarkTheme, DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { useMemo } from 'react'

import { TabBar } from '@/components/layout/tab-bar'
import { CorrectionPage } from '@/features/correction/components/correction-page'
import { HomePage } from '@/features/home/components/home-page'
import { WelcomePage } from '@/features/onboarding/components/welcome-page'
import { SettingsPage } from '@/features/preferences/components/settings-page'
import { ScreeningIntroPage } from '@/features/screening/components/screening-intro-page'
import { ScreeningResultPage } from '@/features/screening/components/screening-result-page'
import { ScreeningTestPage } from '@/features/screening/components/screening-test-page'
import { useTheme } from '@/hooks/use-theme'
import type { RootStackParamList, TabParamList } from '@/router/route-types'
import { appRoutes } from '@/shared/constants/app-routes'
import { fonts } from '@/shared/constants/theme-tokens'

const Stack = createNativeStackNavigator<RootStackParamList>()
const Tabs = createBottomTabNavigator<TabParamList>()
const gestureLocked = { gestureEnabled: false } as const

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <TabBar {...props} />}
    >
      <Tabs.Screen name={appRoutes.home} component={HomePage} options={{ title: 'Início' }} />
      <Tabs.Screen
        name={appRoutes.correction}
        component={CorrectionPage}
        options={{ title: 'Correção' }}
      />
      <Tabs.Screen
        name={appRoutes.settings}
        component={SettingsPage}
        options={{ title: 'Ajustes' }}
      />
    </Tabs.Navigator>
  )
}

interface AppRouterProps {
  onboarded: boolean
}

export function AppRouter({ onboarded }: AppRouterProps) {
  const { colors, scheme } = useTheme()

  const navigationTheme = useMemo<Theme>(() => {
    const base = scheme === 'dark' ? DarkTheme : DefaultTheme
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.blue,
        background: colors.bg,
        card: colors.bg,
        text: colors.text,
        border: colors.line,
        notification: colors.amber,
      },
      fonts: {
        ...base.fonts,
        regular: { fontFamily: fonts.regular, fontWeight: '400' },
        bold: { fontFamily: fonts.bold, fontWeight: '700' },
      },
    }
  }, [colors, scheme])

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        initialRouteName={onboarded ? appRoutes.main : appRoutes.welcome}
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}
      >
        <Stack.Screen name={appRoutes.welcome} component={WelcomePage} />
        <Stack.Screen name={appRoutes.main} component={MainTabs} />
        <Stack.Screen name={appRoutes.screeningIntro} component={ScreeningIntroPage} />
        <Stack.Screen
          name={appRoutes.screeningTest}
          component={ScreeningTestPage}
          options={gestureLocked}
        />
        <Stack.Screen
          name={appRoutes.screeningResult}
          component={ScreeningResultPage}
          options={gestureLocked}
        />
      </Stack.Navigator>
    </NavigationContainer>
  )
}

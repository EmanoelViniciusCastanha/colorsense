import {
  AtkinsonHyperlegible_400Regular,
  AtkinsonHyperlegible_700Bold,
} from '@expo-google-fonts/atkinson-hyperlegible'
import { IBMPlexMono_400Regular, IBMPlexMono_500Medium } from '@expo-google-fonts/ibm-plex-mono'
import { useFonts } from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { AppText } from '@/components/ui/app-text'
import { useLastScreeningStore } from '@/features/preferences/stores/use-last-screening-store'
import { usePreferencesStore } from '@/features/preferences/stores/use-preferences-store'
import { useThemeStore } from '@/features/preferences/stores/use-theme-store'
import { useTheme } from '@/hooks/use-theme'
import { AppProviders } from '@/providers/app-providers'
import { AppRouter } from '@/router'
import { space } from '@/shared/constants/theme-tokens'

type BootStatus = 'loading' | 'ready' | 'failed'

const bootstrap = async () => {
  await Promise.all([
    useThemeStore.persist.rehydrate(),
    useLastScreeningStore.persist.rehydrate(),
    usePreferencesStore.persist.rehydrate(),
  ])
}

function BootFailure() {
  const { colors } = useTheme()
  return (
    <View style={[styles.failure, { backgroundColor: colors.bg }]} accessibilityRole="alert">
      <AppText variant="title2">Não foi possível iniciar o ColorSense</AppText>
      <AppText variant="body" tone="text2">
        Os dados guardados no aparelho não puderam ser lidos. Feche e abra o app novamente.
      </AppText>
    </View>
  )
}

export function App() {
  const [fontsLoaded, fontError] = useFonts({
    AtkinsonHyperlegible_400Regular,
    AtkinsonHyperlegible_700Bold,
    IBMPlexMono_400Regular,
    IBMPlexMono_500Medium,
  })
  const [bootStatus, setBootStatus] = useState<BootStatus>('loading')
  const onboarded = usePreferencesStore((state) => state.onboarded)
  const appReady = (fontsLoaded || fontError !== null) && bootStatus !== 'loading'

  useEffect(() => {
    bootstrap()
      .then(() => setBootStatus('ready'))
      .catch(() => setBootStatus('failed'))
  }, [])

  useEffect(() => {
    if (appReady) void SplashScreen.hideAsync()
  }, [appReady])

  if (!appReady) return null

  return (
    <AppProviders>
      {bootStatus === 'failed' ? <BootFailure /> : <AppRouter onboarded={onboarded} />}
    </AppProviders>
  )
}

const styles = StyleSheet.create({
  failure: {
    flex: 1,
    justifyContent: 'center',
    padding: space.xxl,
    gap: space.md,
  },
})

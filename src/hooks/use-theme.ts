import { useColorScheme } from 'react-native'

import { useThemeStore, type ThemePreference } from '@/features/preferences/stores/use-theme-store'
import { palettes, type ColorScheme, type ColorTokens } from '@/shared/constants/theme-tokens'

interface ThemeValue {
  colors: ColorTokens
  scheme: ColorScheme
  preference: ThemePreference
  setPreference: (preference: ThemePreference) => void
}

export function useTheme(): ThemeValue {
  const systemScheme = useColorScheme()
  const preference = useThemeStore((state) => state.themePreference)
  const setPreference = useThemeStore((state) => state.setThemePreference)
  const scheme: ColorScheme =
    preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference
  return { colors: palettes[scheme], scheme, preference, setPreference }
}

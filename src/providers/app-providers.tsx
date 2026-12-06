import type { ReactNode } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { ThemeProvider } from '@/providers/theme-provider'

interface AppProvidersProps {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <SafeAreaProvider>
      <ThemeProvider>{children}</ThemeProvider>
    </SafeAreaProvider>
  )
}

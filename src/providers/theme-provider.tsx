import { StatusBar } from 'expo-status-bar'
import type { ReactNode } from 'react'

import { useTheme } from '@/hooks/use-theme'

interface ThemeProviderProps {
  children: ReactNode
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const { scheme } = useTheme()
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {children}
    </>
  )
}

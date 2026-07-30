import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { storageService } from '@/services/storage-service'
import { storageKeys } from '@/shared/constants/storage-keys'

export type ThemePreference = 'light' | 'dark' | 'system'

interface ThemeState {
  themePreference: ThemePreference
  setThemePreference: (themePreference: ThemePreference) => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      themePreference: 'system',
      setThemePreference: (themePreference) => set({ themePreference }),
    }),
    { name: storageKeys.theme, storage: createJSONStorage(() => storageService) },
  ),
)

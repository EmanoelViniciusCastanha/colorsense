import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { LastColor } from '@/features/preferences/types/last-color'
import { storageService } from '@/services/storage-service'
import { storageKeys } from '@/shared/constants/storage-keys'

interface PreferencesState {
  onboarded: boolean
  speakOnIdentify: boolean
  lastColor: LastColor | null
  setOnboarded: (onboarded: boolean) => void
  setSpeakOnIdentify: (speakOnIdentify: boolean) => void
  setLastColor: (lastColor: LastColor) => void
  clearPersonalData: () => void
}

const initialPreferences = {
  onboarded: false,
  speakOnIdentify: false,
  lastColor: null,
} as const

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      ...initialPreferences,
      setOnboarded: (onboarded) => set({ onboarded }),
      setSpeakOnIdentify: (speakOnIdentify) => set({ speakOnIdentify }),
      setLastColor: (lastColor) => set({ lastColor }),
      clearPersonalData: () => set(initialPreferences),
    }),
    {
      name: storageKeys.preferences,
      storage: createJSONStorage(() => storageService),
      partialize: ({ onboarded, speakOnIdentify, lastColor }) => ({
        onboarded,
        speakOnIdentify,
        lastColor,
      }),
    },
  ),
)

import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { storageService } from '@/services/storage-service'
import { storageKeys } from '@/shared/constants/storage-keys'

interface PreferencesState {
  onboarded: boolean
  setOnboarded: (onboarded: boolean) => void
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      onboarded: false,
      setOnboarded: (onboarded) => set({ onboarded }),
    }),
    {
      name: storageKeys.preferences,
      storage: createJSONStorage(() => storageService),
      partialize: ({ onboarded }) => ({ onboarded }),
    },
  ),
)

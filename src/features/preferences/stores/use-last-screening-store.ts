import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { LastScreening, ScreeningScore } from '@/features/screening/types/screening-score'
import { storageService } from '@/services/storage-service'
import { storageKeys } from '@/shared/constants/storage-keys'

interface LastScreeningState {
  lastScreening: LastScreening | null
  saveScore: (score: ScreeningScore, now?: Date) => void
  clear: () => void
}

export const useLastScreeningStore = create<LastScreeningState>()(
  persist(
    (set) => ({
      lastScreening: null,
      saveScore: (score, now = new Date()) => {
        if (score.outcome === 'inconclusivo') return
        set({
          lastScreening: {
            date: now.toISOString(),
            outcome: score.outcome,
            readAsNormal: score.readAsNormal,
            total: score.total,
            suggestion: score.suggestion,
          },
        })
      },
      clear: () => set({ lastScreening: null }),
    }),
    {
      name: storageKeys.lastScreening,
      storage: createJSONStorage(() => storageService),
      partialize: ({ lastScreening }) => ({ lastScreening }),
      version: 1,
      migrate: () => ({ lastScreening: null }),
    },
  ),
)

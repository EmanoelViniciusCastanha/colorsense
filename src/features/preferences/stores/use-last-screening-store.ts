import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { noEvidence } from '@/features/screening/functions/score-screening'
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
            evidence: score.evidence,
            findings: score.findings,
          },
        })
      },
      clear: () => set({ lastScreening: null }),
    }),
    {
      name: storageKeys.lastScreening,
      storage: createJSONStorage(() => storageService),
      partialize: ({ lastScreening }) => ({ lastScreening }),
      version: 2,
      migrate: (persisted, version) => {
        const saved = (persisted as { lastScreening?: LastScreening | null } | null)?.lastScreening
        if (version !== 1 || !saved) return { lastScreening: null }
        return { lastScreening: { ...saved, evidence: noEvidence, findings: [] } }
      },
    },
  ),
)

import { create } from 'zustand'

import { plateSpecs } from '@/features/screening/constants/plate-specs'
import { normalizeAnswer } from '@/features/screening/functions/score-screening'
import type { PlateAnswer } from '@/features/screening/types/plate'

interface ScreeningState {
  currentIndex: number
  answers: readonly PlateAnswer[]
  answerCurrent: (value: string | null) => void
  reset: () => void
}

export const useScreeningStore = create<ScreeningState>()((set) => ({
  currentIndex: 0,
  answers: [],
  answerCurrent: (value) =>
    set((state) => {
      const spec = plateSpecs[state.currentIndex]
      if (!spec) return state
      return {
        answers: [...state.answers, { plateId: spec.id, value: normalizeAnswer(value) }],
        currentIndex: state.currentIndex + 1,
      }
    }),
  reset: () => set({ currentIndex: 0, answers: [] }),
}))

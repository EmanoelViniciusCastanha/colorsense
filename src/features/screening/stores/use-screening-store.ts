import { create } from 'zustand'

import { screeningPlates } from '@/features/screening/constants/screening-plates'
import { normalizeAnswer } from '@/features/screening/functions/score-screening'
import type { PlateAnswer } from '@/features/screening/types/plate'

interface ScreeningState {
  currentIndex: number
  answers: readonly PlateAnswer[]
  answerPlate: (plateId: string, value: string | null) => void
  reset: () => void
}

export const useScreeningStore = create<ScreeningState>()((set) => ({
  currentIndex: 0,
  answers: [],
  answerPlate: (plateId, value) =>
    set((state) => {
      const plate = screeningPlates[state.currentIndex]
      if (plate?.id !== plateId) return state
      return {
        answers: [...state.answers, { plateId: plate.id, value: normalizeAnswer(value) }],
        currentIndex: state.currentIndex + 1,
      }
    }),
  reset: () => set({ currentIndex: 0, answers: [] }),
}))

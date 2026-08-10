import { useCallback } from 'react'

import { useProfileQuery } from '@/features/profile/hooks/use-profile-query'
import { useUpdateCorrectionMutation } from '@/features/profile/hooks/use-update-correction-mutation'
import type { CorrectionSettings } from '@/features/profile/types/profile'

export function useCorrectionSettings() {
  const { data: profile } = useProfileQuery()
  const { mutate } = useUpdateCorrectionMutation()

  const update = useCallback(
    (changes: Partial<CorrectionSettings>) => {
      if (!profile) return
      mutate({
        active: changes.active ?? profile.correctionActive,
        intensity: changes.intensity ?? profile.correctionIntensity,
      })
    },
    [mutate, profile],
  )

  return { profile: profile ?? null, update }
}

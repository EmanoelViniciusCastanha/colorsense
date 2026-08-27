import { useMemo } from 'react'

import { correctionMatrix, toSkiaColorMatrix } from '@/features/correction/functions/daltonize'
import type { SkiaColorMatrix } from '@/features/correction/types/correction-profile'
import { useProfileQuery } from '@/features/profile/hooks/use-profile-query'

export function useCorrectionMatrix(): SkiaColorMatrix | null {
  const { data: profile } = useProfileQuery()
  return useMemo(() => {
    if (!profile?.correctionActive || profile.correctionIntensity === 0) return null
    return toSkiaColorMatrix(
      correctionMatrix({
        type: profile.type,
        severity: profile.severity,
        intensity: profile.correctionIntensity,
      }),
    )
  }, [profile])
}

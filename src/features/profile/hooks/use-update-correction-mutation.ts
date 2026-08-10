import { useMutation, useQueryClient } from '@tanstack/react-query'

import { profileService } from '@/features/profile/services/profile-service'
import type { CorrectionSettings, Profile } from '@/features/profile/types/profile'
import { queryKeys } from '@/shared/constants/query-keys'

export const useUpdateCorrectionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    scope: { id: 'correction-settings' },
    mutationFn: (settings: CorrectionSettings) => profileService.updateCorrection(settings),
    onMutate: (settings) => {
      queryClient.setQueryData<Profile | null>(queryKeys.profile.detail(), (current) =>
        current
          ? {
              ...current,
              correctionActive: settings.active,
              correctionIntensity: settings.intensity,
            }
          : current,
      )
    },
    onError: () => queryClient.invalidateQueries({ queryKey: queryKeys.profile.all }),
  })
}

import { useMutation, useQueryClient } from '@tanstack/react-query'

import { usePreferencesStore } from '@/features/preferences/stores/use-preferences-store'
import { profileService } from '@/features/profile/services/profile-service'
import { reportFileService } from '@/features/profile/services/report-file-service'
import { testResultService } from '@/features/screening/services/test-result-service'
import { queryKeys } from '@/shared/constants/query-keys'

export const useEraseDataMutation = () => {
  const queryClient = useQueryClient()
  const clearPersonalData = usePreferencesStore((state) => state.clearPersonalData)
  return useMutation({
    mutationFn: async () => {
      await profileService.deleteProfile()
      await testResultService.deleteAll()
      reportFileService.removeAll()
    },
    onSuccess: () => {
      clearPersonalData()
      queryClient.setQueryData(queryKeys.profile.detail(), null)
      return queryClient.invalidateQueries({ queryKey: queryKeys.testResults.all })
    },
  })
}

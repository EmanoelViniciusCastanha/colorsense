import { useMutation, useQueryClient } from '@tanstack/react-query'

import { profileService } from '@/features/profile/services/profile-service'
import { reportFileService } from '@/features/profile/services/report-file-service'
import type { Profile, ProfileInput, ReportDraft } from '@/features/profile/types/profile'
import { queryKeys } from '@/shared/constants/query-keys'

interface SaveProfileVariables {
  readonly type: ProfileInput['type']
  readonly severity: number
  readonly report: ReportDraft
  readonly previous: Profile | null
}

export const useSaveProfileMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ type, severity, report, previous }: SaveProfileVariables) => {
      const stored =
        report.kind === 'new'
          ? await reportFileService.store(report)
          : report.kind === 'existing'
            ? report.report
            : null
      const saved = await profileService.saveProfile({ type, severity, report: stored })
      if (previous?.report && previous.report.uri !== stored?.uri) {
        reportFileService.remove(previous.report)
      }
      return saved
    },
    onSuccess: (profile) => queryClient.setQueryData(queryKeys.profile.detail(), profile),
  })
}

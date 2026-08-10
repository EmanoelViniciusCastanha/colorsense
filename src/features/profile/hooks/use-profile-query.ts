import { queryOptions, useQuery } from '@tanstack/react-query'

import { profileService } from '@/features/profile/services/profile-service'
import { queryKeys } from '@/shared/constants/query-keys'

export const profileQueryOptions = () =>
  queryOptions({
    queryKey: queryKeys.profile.detail(),
    queryFn: profileService.getProfile,
  })

export const useProfileQuery = () => useQuery(profileQueryOptions())

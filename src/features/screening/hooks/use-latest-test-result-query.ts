import { queryOptions, useQuery } from '@tanstack/react-query'

import { testResultService } from '@/features/screening/services/test-result-service'
import { queryKeys } from '@/shared/constants/query-keys'

export const latestTestResultQueryOptions = () =>
  queryOptions({
    queryKey: queryKeys.testResults.latest(),
    queryFn: testResultService.latest,
  })

export const useLatestTestResultQuery = () => useQuery(latestTestResultQueryOptions())

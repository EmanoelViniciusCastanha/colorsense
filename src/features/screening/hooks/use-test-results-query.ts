import { queryOptions, useQuery } from '@tanstack/react-query'

import { testResultService } from '@/features/screening/services/test-result-service'
import { queryKeys } from '@/shared/constants/query-keys'

export const testResultsQueryOptions = () =>
  queryOptions({
    queryKey: queryKeys.testResults.list(),
    queryFn: testResultService.list,
  })

export const useTestResultsQuery = () => useQuery(testResultsQueryOptions())

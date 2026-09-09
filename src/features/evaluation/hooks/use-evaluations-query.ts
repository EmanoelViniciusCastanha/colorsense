import { queryOptions, useQuery } from '@tanstack/react-query'

import { evaluationService } from '@/features/evaluation/services/evaluation-service'
import { queryKeys } from '@/shared/constants/query-keys'

export const evaluationsQueryOptions = () =>
  queryOptions({
    queryKey: queryKeys.evaluations.list(),
    queryFn: evaluationService.list,
  })

export const useEvaluationsQuery = () => useQuery(evaluationsQueryOptions())

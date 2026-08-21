import { useMutation, useQueryClient } from '@tanstack/react-query'

import { testResultService } from '@/features/screening/services/test-result-service'
import type { NewTestResult } from '@/features/screening/types/test-result'
import { queryKeys } from '@/shared/constants/query-keys'

export const useCreateTestResultMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (result: NewTestResult) => testResultService.create(result),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.testResults.all }),
  })
}

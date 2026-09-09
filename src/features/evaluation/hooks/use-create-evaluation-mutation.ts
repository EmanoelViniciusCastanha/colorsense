import { useMutation, useQueryClient } from '@tanstack/react-query'

import { evaluationService } from '@/features/evaluation/services/evaluation-service'
import type { NewEvaluation } from '@/features/evaluation/types/evaluation'
import { queryKeys } from '@/shared/constants/query-keys'

export const useCreateEvaluationMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (evaluation: NewEvaluation) => evaluationService.create(evaluation),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.evaluations.all }),
  })
}

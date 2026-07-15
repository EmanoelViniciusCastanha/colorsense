export const queryKeys = {
  profile: {
    all: ['profile'] as const,
    detail: () => [...queryKeys.profile.all, 'detail'] as const,
  },
  testResults: {
    all: ['test-results'] as const,
    list: () => [...queryKeys.testResults.all, 'list'] as const,
    latest: () => [...queryKeys.testResults.all, 'latest'] as const,
  },
  evaluations: {
    all: ['evaluations'] as const,
    list: () => [...queryKeys.evaluations.all, 'list'] as const,
  },
} as const

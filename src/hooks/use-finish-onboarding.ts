import { useNavigation } from '@react-navigation/native'
import { useCallback } from 'react'

import { usePreferencesStore } from '@/features/preferences/stores/use-preferences-store'
import type { TabParamList } from '@/router/route-types'
import { appRoutes } from '@/shared/constants/app-routes'

export function useFinishOnboarding(): (tab?: keyof TabParamList) => void {
  const navigation = useNavigation()
  const setOnboarded = usePreferencesStore((state) => state.setOnboarded)
  return useCallback(
    (tab: keyof TabParamList = appRoutes.home) => {
      setOnboarded(true)
      navigation.reset({ index: 0, routes: [{ name: appRoutes.main, params: { screen: tab } }] })
    },
    [navigation, setOnboarded],
  )
}

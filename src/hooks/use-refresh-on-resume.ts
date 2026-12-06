import { useFocusEffect } from '@react-navigation/native'
import { useCallback, useEffect } from 'react'
import { AppState } from 'react-native'

export function useRefreshOnResume(refresh: () => void): void {
  useFocusEffect(
    useCallback(() => {
      refresh()
    }, [refresh]),
  )
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh()
    })
    return () => subscription.remove()
  }, [refresh])
}

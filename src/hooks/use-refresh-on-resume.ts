import { useFocusEffect, useNavigation } from '@react-navigation/native'
import { useCallback, useEffect } from 'react'
import { AppState } from 'react-native'

export function useRefreshOnResume(refresh: () => void): void {
  const navigation = useNavigation()
  useFocusEffect(
    useCallback(() => {
      refresh()
    }, [refresh]),
  )
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && navigation.isFocused()) refresh()
    })
    return () => subscription.remove()
  }, [navigation, refresh])
}

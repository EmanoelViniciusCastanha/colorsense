import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs'
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import type { ScreeningScore } from '@/features/screening/types/screening-score'
import type { DeficiencyType } from '@/shared/constants/deficiency-types'

export type TabParamList = {
  home: undefined
  identify: undefined
  profile: undefined
}

export type RootStackParamList = {
  welcome: undefined
  main: NavigatorScreenParams<TabParamList> | undefined
  'profile-form': { suggestedType?: DeficiencyType; fromScreening?: boolean } | undefined
  'screening-intro': undefined
  'screening-test': undefined
  'screening-result': { score: ScreeningScore }
  'correction-preview': undefined
  evaluation: undefined
  'evaluation-done': { score: number }
  'evaluation-results': undefined
}

export type RootScreenProps<RouteName extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  RouteName
>

export type TabScreenProps<RouteName extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, RouteName>,
  NativeStackScreenProps<RootStackParamList>
>

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

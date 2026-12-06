import { ColorCorrectionModule } from '@modules/color-correction'
import { PermissionsAndroid, Platform } from 'react-native'

import {
  correctionLevels,
  daltonizerValues,
} from '@/features/correction/constants/correction-modes'
import {
  normalizeLevel,
  parseCorrectionMode,
} from '@/features/correction/functions/color-correction'
import type { DeficiencyType } from '@/shared/constants/deficiency-types'

const native = ColorCorrectionModule

export interface CorrectionStatus {
  readonly available: boolean
  readonly canWrite: boolean
  readonly levelSupported: boolean
  readonly enabled: boolean
  readonly mode: DeficiencyType | null
  readonly level: number
}

async function requestNotificationPermission(): Promise<void> {
  if (Platform.OS !== 'android' || Platform.Version < 33) return
  await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS)
}

export const colorCorrectionService = {
  status(): CorrectionStatus {
    if (!native) {
      return {
        available: false,
        canWrite: false,
        levelSupported: false,
        enabled: false,
        mode: null,
        level: correctionLevels.initial,
      }
    }
    const state = native.getState()
    return {
      available: true,
      canWrite: native.canWriteSecureSettings(),
      levelSupported: native.isLevelSupported(),
      enabled: state.enabled,
      mode: parseCorrectionMode(state.mode),
      level: normalizeLevel(state.level),
    }
  },

  async activate(mode: DeficiencyType): Promise<boolean> {
    if (!native?.setMode(daltonizerValues[mode])) return false
    await requestNotificationPermission()
    return native.setEnabled(true)
  },

  async setEnabled(enabled: boolean): Promise<boolean> {
    if (!native) return false
    if (enabled) await requestNotificationPermission()
    return native.setEnabled(enabled)
  },

  setMode(mode: DeficiencyType): boolean {
    return native?.setMode(daltonizerValues[mode]) ?? false
  },

  setLevel(level: number): boolean {
    return native?.setLevel(normalizeLevel(level)) ?? false
  },

  turnOff(): void {
    if (native?.canWriteSecureSettings()) native.setEnabled(false)
  },

  syncNotification(): void {
    native?.syncStatusNotification()
  },

  openSystemSettings(): void {
    native?.openColorCorrectionSettings()
  },
}

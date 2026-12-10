import {
  ColorCorrectionModule,
  type ShizukuGrantResult,
  type ShizukuStatus,
} from '@modules/color-correction'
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
  readonly enabled: boolean | null
  readonly mode: DeficiencyType | null
  readonly level: number
  readonly levelFromSystem: boolean
  readonly shizuku: ShizukuStatus
}

async function requestNotificationPermission(): Promise<void> {
  if (Platform.OS !== 'android' || Platform.Version < 33) return
  await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS)
}

async function activate(mode: DeficiencyType, level: number | null): Promise<boolean> {
  if (!native?.setMode(daltonizerValues[mode])) return false
  if (level !== null && native.isLevelSupported()) native.setLevel(level)
  await requestNotificationPermission()
  return native.setEnabled(true)
}

export const colorCorrectionService = {
  status(): CorrectionStatus {
    if (!native) {
      return {
        available: false,
        canWrite: false,
        levelSupported: false,
        enabled: null,
        mode: null,
        level: correctionLevels.initial,
        levelFromSystem: false,
        shizuku: 'not_installed',
      }
    }
    const state = native.getState()
    return {
      available: true,
      canWrite: native.canWriteSecureSettings(),
      levelSupported: native.isLevelSupported(),
      enabled: state.enabled,
      mode: state.mode === null ? null : parseCorrectionMode(state.mode),
      level: normalizeLevel(state.level ?? correctionLevels.initial),
      levelFromSystem: state.levelFromSystem,
      shizuku: native.getShizukuStatus(),
    }
  },

  activate(mode: DeficiencyType): Promise<boolean> {
    return activate(mode, null)
  },

  applySuggestion(mode: DeficiencyType): Promise<boolean> {
    return activate(mode, correctionLevels.initial)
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

  async openSystemSettings(): Promise<void> {
    await requestNotificationPermission()
    native?.openColorCorrectionSettings()
  },

  openShizuku(): void {
    native?.openShizuku()
  },

  async grantWithShizuku(): Promise<ShizukuGrantResult> {
    return native ? native.grantWithShizuku() : 'not_installed'
  },
}

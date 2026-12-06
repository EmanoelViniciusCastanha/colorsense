import {
  correctionLevels,
  daltonizerValues,
  secureSettingsPermission,
} from '@/features/correction/constants/correction-modes'
import type { ScreeningSuggestion } from '@/features/screening/types/screening-score'
import { deficiencyTypes, type DeficiencyType } from '@/shared/constants/deficiency-types'
import { clamp } from '@/shared/functions/color-conversion'

export function parseCorrectionMode(value: number): DeficiencyType | null {
  return deficiencyTypes.find((type) => daltonizerValues[type] === value) ?? null
}

export function normalizeLevel(level: number): number {
  return Math.round(clamp(level, correctionLevels.min, correctionLevels.max))
}

export function formatLevel(level: number): string {
  return `${normalizeLevel(level)} de ${correctionLevels.max}`
}

export function correctionGrantCommand(packageName: string): string {
  return `adb shell pm grant ${packageName} ${secureSettingsPermission}`
}

export function correctionForSuggestion(suggestion: ScreeningSuggestion): DeficiencyType {
  return suggestion === 'vermelho_verde' ? 'deutan' : suggestion
}

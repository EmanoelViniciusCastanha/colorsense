import { deficiencyTypeNames, type DeficiencyType } from '@/shared/constants/deficiency-types'

export const correctionModes = [
  'deutan',
  'protan',
  'tritan',
] as const satisfies readonly DeficiencyType[]

export const daltonizerValues: Record<DeficiencyType, number> = {
  protan: 11,
  deutan: 12,
  tritan: 13,
}

export const correctionModeLabels: Record<DeficiencyType, { title: string; description: string }> =
  {
    deutan: {
      title: `${deficiencyTypeNames.deutan.anomaly} (${deficiencyTypeNames.deutan.axis})`,
      description: deficiencyTypeNames.deutan.description,
    },
    protan: {
      title: `${deficiencyTypeNames.protan.anomaly} (${deficiencyTypeNames.protan.axis})`,
      description: deficiencyTypeNames.protan.description,
    },
    tritan: {
      title: `${deficiencyTypeNames.tritan.anomaly} (${deficiencyTypeNames.tritan.axis})`,
      description: deficiencyTypeNames.tritan.description,
    },
  }

export const correctionLevels = { min: 1, max: 10, initial: 7 } as const

export const secureSettingsPermission = 'android.permission.WRITE_SECURE_SETTINGS'

export const deficiencyTypes = ['protan', 'deutan', 'tritan'] as const

export type DeficiencyType = (typeof deficiencyTypes)[number]

export const severitySteps = [0.25, 0.5, 0.75, 1] as const

export type SeverityStep = 0 | 1 | 2 | 3

export const severityStepLabels = ['Leve', 'Moderado', 'Forte', 'Total'] as const

export const severityAdjectives = ['leve', 'moderada', 'forte'] as const

export interface DeficiencyTypeNames {
  readonly anomaly: string
  readonly anopia: string
  readonly pair: string
  readonly mark: string
  readonly perception: string
}

export const deficiencyTypeNames: Record<DeficiencyType, DeficiencyTypeNames> = {
  protan: {
    anomaly: 'Protanomalia',
    anopia: 'Protanopia',
    pair: 'Protanopia / Protanomalia',
    mark: 'P',
    perception:
      'Menor percepção do vermelho. Tons vermelhos podem parecer escuros ou acastanhados.',
  },
  deutan: {
    anomaly: 'Deuteranomalia',
    anopia: 'Deuteranopia',
    pair: 'Deuteranopia / Deuteranomalia',
    mark: 'D',
    perception:
      'Menor percepção do verde. Verdes e vermelhos podem se confundir. É o tipo mais comum.',
  },
  tritan: {
    anomaly: 'Tritanomalia',
    anopia: 'Tritanopia',
    pair: 'Tritanopia / Tritanomalia',
    mark: 'T',
    perception: 'Menor percepção do azul. Azul e verde, ou amarelo e rosa, podem se confundir.',
  },
}

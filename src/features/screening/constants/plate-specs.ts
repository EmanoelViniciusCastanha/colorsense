import type { PlateSpec } from '@/features/screening/types/plate'

export const confusionDistance = 0.032

export const luminanceFactors = [0.74, 0.82, 0.9, 0.98, 1.06] as const

export const dotRadii = [0.021, 0.026, 0.031, 0.037, 0.044] as const

export const dotGap = 0.007

export const placementAttempts = 12000

export const packingCellSize = 0.1

export const demoFigureHex = '#C4572B'

export const redGreenErrorThreshold = 3

export const plateSpecs: readonly PlateSpec[] = [
  { id: 'demonstracao', answer: '12', kind: 'demo', seed: 1101, baseHex: '#C9CCD1' },
  { id: 'protan-1', answer: '74', kind: 'protan', seed: 2203, baseHex: '#B49A62' },
  { id: 'deutan-1', answer: '42', kind: 'deutan', seed: 3307, baseHex: '#AE9B6A' },
  { id: 'protan-2', answer: '29', kind: 'protan', seed: 4409, baseHex: '#A59A70' },
  { id: 'deutan-2', answer: '96', kind: 'deutan', seed: 5501, baseHex: '#B3986A' },
  { id: 'protan-3', answer: '5', kind: 'protan', seed: 6607, baseHex: '#AB9866' },
  { id: 'deutan-3', answer: '7', kind: 'deutan', seed: 7703, baseHex: '#A99D6C' },
  { id: 'protan-4', answer: '63', kind: 'protan', seed: 8803, baseHex: '#B09C6A' },
  { id: 'deutan-4', answer: '38', kind: 'deutan', seed: 9901, baseHex: '#A89A66' },
]

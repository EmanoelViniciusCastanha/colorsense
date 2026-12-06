export const deficiencyTypes = ['protan', 'deutan', 'tritan'] as const

export type DeficiencyType = (typeof deficiencyTypes)[number]

export interface DeficiencyTypeNames {
  readonly anomaly: string
  readonly axis: string
  readonly description: string
}

export const deficiencyTypeNames: Record<DeficiencyType, DeficiencyTypeNames> = {
  protan: {
    anomaly: 'Protanomalia',
    axis: 'vermelho-verde',
    description: 'Para quem percebe menos o vermelho.',
  },
  deutan: {
    anomaly: 'Deuteranomalia',
    axis: 'vermelho-verde',
    description: 'Para quem percebe menos o verde. É o tipo mais frequente.',
  },
  tritan: {
    anomaly: 'Tritanomalia',
    axis: 'azul-amarelo',
    description: 'Para quem percebe menos o azul. É bem mais rara.',
  },
}

import {
  conditionName,
  conditionShortName,
  severityLabel,
  severityToStep,
  stepToSeverity,
} from '@/shared/functions/deficiency-names'

describe('nomes do tipo e do grau', () => {
  it('compõe o nome resultante do perfil', () => {
    expect(conditionName('deutan', 0.5)).toBe('Deuteranomalia moderada')
    expect(conditionName('protan', 0.25)).toBe('Protanomalia leve')
    expect(conditionName('tritan', 0.75)).toBe('Tritanomalia forte')
    expect(conditionName('deutan', 1)).toBe('Deuteranopia')
    expect(conditionShortName('protan', 1)).toBe('Protanopia')
  })

  it('converte entre grau contínuo e passo do controle', () => {
    expect(severityToStep(0.5)).toBe(1)
    expect(stepToSeverity(2)).toBe(0.75)
    expect(severityLabel(1)).toBe('Total')
  })
})

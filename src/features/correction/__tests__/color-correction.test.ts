import {
  correctionLevels,
  correctionModes,
  daltonizerValues,
} from '@/features/correction/constants/correction-modes'
import {
  correctionForSuggestion,
  correctionGrantCommand,
  formatLevel,
  normalizeLevel,
  parseCorrectionMode,
} from '@/features/correction/functions/color-correction'
import { appInfo } from '@/shared/constants/app-info'

describe('correção de cores do Android', () => {
  it('oferece deuteranomalia, protanomalia e tritanomalia', () => {
    expect(correctionModes).toEqual(['deutan', 'protan', 'tritan'])
  })

  it('usa os valores do Android para cada tipo', () => {
    expect(daltonizerValues).toEqual({ protan: 11, deutan: 12, tritan: 13 })
  })

  it('reconhece o tipo gravado no sistema', () => {
    expect(parseCorrectionMode(11)).toBe('protan')
    expect(parseCorrectionMode(12)).toBe('deutan')
    expect(parseCorrectionMode(13)).toBe('tritan')
    expect(parseCorrectionMode(0)).toBeNull()
  })

  it('mantém a intensidade entre 1 e 10, como o Android', () => {
    expect(correctionLevels).toEqual({ min: 1, max: 10, initial: 7 })
    expect(normalizeLevel(0)).toBe(1)
    expect(normalizeLevel(6.6)).toBe(7)
    expect(normalizeLevel(14)).toBe(10)
    expect(formatLevel(7)).toBe('7 de 10')
  })

  it('liga o tipo sugerido pela triagem e começa pela deuteranomalia sem tipo definido', () => {
    expect(correctionForSuggestion('protan')).toBe('protan')
    expect(correctionForSuggestion('deutan')).toBe('deutan')
    expect(correctionForSuggestion('tritan')).toBe('tritan')
    expect(correctionForSuggestion('vermelho_verde')).toBe('deutan')
  })

  it('monta o comando de liberação pelo computador', () => {
    expect(correctionGrantCommand(appInfo.packageName)).toBe(
      'adb shell pm grant br.edu.unespar.colorsense android.permission.WRITE_SECURE_SETTINGS',
    )
  })
})

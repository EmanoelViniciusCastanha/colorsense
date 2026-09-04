import { chromaticColors } from '@/features/identification/constants/color-names'
import { nameColor } from '@/features/identification/functions/name-color'
import { hexToRgb } from '@/shared/functions/color-conversion'
import type { Rgb } from '@/shared/types/color'

describe('nomeação de cor (RGB -> nome em PT-BR)', () => {
  it('nomeia o vermelho da especificação', () => {
    const result = nameColor({ r: 181, g: 51, b: 42 })
    expect(result.name).toBe('Vermelho')
    expect(result.description).toBe('Vermelho escuro, tom quente')
    expect(result.hex).toBe('#B5332A')
  })

  const cases: readonly (readonly [Rgb, string])[] = [
    [{ r: 0, g: 0, b: 0 }, 'Preto'],
    [{ r: 255, g: 255, b: 255 }, 'Branco'],
    [{ r: 128, g: 128, b: 128 }, 'Cinza'],
    [{ r: 30, g: 90, b: 200 }, 'Azul'],
    [{ r: 46, g: 160, b: 70 }, 'Verde'],
    [{ r: 250, g: 200, b: 40 }, 'Amarelo'],
    [{ r: 240, g: 120, b: 10 }, 'Laranja'],
    [{ r: 110, g: 30, b: 150 }, 'Roxo'],
    [{ r: 100, g: 70, b: 60 }, 'Marrom'],
  ]

  it.each(cases)('%j é %s', (rgb, expected) => {
    expect(nameColor(rgb).name).toBe(expected)
  })

  it('cada cor de referência da tabela é nomeada por ela mesma', () => {
    for (const color of chromaticColors) {
      expect(nameColor(hexToRgb(color.hex)).name).toBe(color.name)
    }
  })

  it('tolera variações moderadas de iluminação', () => {
    expect(nameColor({ r: 205, g: 45, b: 40 }).name).toBe('Vermelho')
    expect(nameColor({ r: 40, g: 75, b: 170 }).name).toBe('Azul')
  })
})

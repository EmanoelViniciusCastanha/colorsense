import {
  contrastRatio,
  hexToRgb,
  linearToRgb,
  rgbToHex,
  rgbToLinear,
} from '@/shared/functions/color-conversion'

describe('conversões de cor', () => {
  it('converte HEX para RGB e de volta', () => {
    expect(hexToRgb('#B5332A')).toEqual({ r: 181, g: 51, b: 42 })
    expect(rgbToHex({ r: 181, g: 51, b: 42 })).toBe('#B5332A')
  })

  it('rejeita HEX inválido', () => {
    expect(() => hexToRgb('vermelho')).toThrow('Cor hexadecimal inválida')
  })

  it('ida e volta entre sRGB e RGB linear preserva a cor', () => {
    const rgb = { r: 12, g: 128, b: 250 }
    expect(linearToRgb(rgbToLinear(rgb))).toEqual(rgb)
  })

  it('calcula contraste WCAG', () => {
    expect(contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBeCloseTo(21, 0)
    expect(contrastRatio({ r: 255, g: 255, b: 255 }, { r: 255, g: 255, b: 255 })).toBe(1)
  })
})

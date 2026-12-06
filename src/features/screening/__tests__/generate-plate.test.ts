import { luminanceFactors } from '@/features/screening/constants/generated-plate-config'
import { screeningPlates } from '@/features/screening/constants/screening-plates'
import {
  isInGamut,
  withLuminance,
  xyYToLinear,
  xyYToRgb,
} from '@/features/screening/functions/confusion-lines'
import { glyphsByDigit, isInsideGlyph } from '@/features/screening/functions/digit-glyphs'
import {
  generatePlate,
  plateColors,
  plateDigits,
} from '@/features/screening/functions/generate-plate'
import { simulateDichromat } from '@/features/screening/functions/simulate-dichromat'
import type { GeneratedPlateSpec } from '@/features/screening/types/plate'
import { deficiencyTypes } from '@/shared/constants/deficiency-types'
import { rgbToLinear } from '@/shared/functions/color-conversion'
import type { Rgb } from '@/shared/types/color'

function toLab(rgb: Rgb): readonly [number, number, number] {
  const [r, g, b] = rgbToLinear(rgb)
  const x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047
  const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b
  const z = (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))]
}

const deltaE = (first: Rgb, second: Rgb) => {
  const [l1, a1, b1] = toLab(first)
  const [l2, a2, b2] = toLab(second)
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2)
}

const generated = screeningPlates.flatMap((plate): [string, GeneratedPlateSpec][] =>
  plate.source === 'generated' ? [[plate.id, plate.spec]] : [],
)

const figures = generated.flatMap(([id, spec]) =>
  spec.figures.map((figure, index) => [`${id} (${figure.digit})`, spec, index] as const),
)

describe('placas geradas pelo aplicativo', () => {
  it('cobrem os três tipos e têm uma placa de classificação protan e deutan', () => {
    const axes = generated.map(([, spec]) => spec.figures.map((figure) => figure.axis).join('+'))
    expect(axes).toEqual(['protan', 'tritan', 'deutan', 'protan+deutan', 'tritan'])
  })

  it.each(generated)('%s: a leitura esperada são os algarismos das figuras', (id, spec) => {
    const plate = screeningPlates.find((candidate) => candidate.id === id)
    expect(plate?.expected).toBe(plateDigits(spec))
  })

  it.each(generated)('%s: é sempre a mesma placa para a mesma semente', (_id, spec) => {
    expect(generatePlate(spec).dots).toEqual(generatePlate(spec).dots)
  })

  it.each(generated)('%s: tem pontos suficientes em cada figura e no fundo', (_id, spec) => {
    const plate = generatePlate(spec)
    expect(plate.dots.length).toBeGreaterThan(350)
    spec.figures.forEach((_figure, index) => {
      expect(plate.dots.filter((dot) => dot.figure === index).length).toBeGreaterThan(25)
    })
    expect(plate.dots.every((dot) => Math.hypot(dot.x, dot.y) + dot.r <= 1.0001)).toBe(true)
  })

  it.each(generated)('%s: usa só cores que a tela consegue exibir', (_id, spec) => {
    const colors = plateColors(spec)
    for (const color of [colors.background, ...colors.figures]) {
      for (const factor of luminanceFactors) {
        expect(isInGamut(xyYToLinear(withLuminance(color, factor)), 0.004)).toBe(true)
      }
    }
  })

  it.each(generated)('%s: figuras e fundo têm a mesma luminância', (_id, spec) => {
    const colors = plateColors(spec)
    for (const figure of colors.figures) expect(figure.Y).toBeCloseTo(colors.background.Y, 10)
  })

  it.each(figures)(
    '%s: some na simulação do próprio tipo e continua visível nos outros',
    (_label, spec, index) => {
      const colors = plateColors(spec)
      const axis = spec.figures[index]?.axis
      const figureColor = colors.figures[index]
      if (!axis || !figureColor) throw new Error('figura inexistente')
      const figure = xyYToRgb(figureColor)
      const background = xyYToRgb(colors.background)
      const typical = deltaE(figure, background)
      const simulated = (type: (typeof deficiencyTypes)[number]) =>
        deltaE(simulateDichromat(figure, type), simulateDichromat(background, type)) / typical
      expect(typical).toBeGreaterThan(20)
      expect(simulated(axis)).toBeLessThan(0.3)
      for (const other of deficiencyTypes.filter((type) => type !== axis)) {
        expect(simulated(other)).toBeGreaterThan(0.4)
      }
    },
  )

  it('desenha cada algarismo em sete segmentos, lado a lado', () => {
    const [seven] = glyphsByDigit('7')
    expect(seven).toHaveLength(3)
    expect(isInsideGlyph({ x: 0, y: -0.475 }, seven ?? [])).toBe(true)
    expect(isInsideGlyph({ x: 0, y: 0 }, seven ?? [])).toBe(false)
    const [left, right] = glyphsByDigit('42')
    expect(isInsideGlyph({ x: -0.38, y: 0 }, left ?? [])).toBe(true)
    expect(isInsideGlyph({ x: -0.38, y: 0 }, right ?? [])).toBe(false)
  })
})

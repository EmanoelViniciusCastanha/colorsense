import { simulateRgb } from '@/features/correction/functions/daltonize'
import { luminanceFactors, plateSpecs } from '@/features/screening/constants/plate-specs'
import {
  isInGamut,
  withLuminance,
  xyYToLinear,
  xyYToRgb,
} from '@/features/screening/functions/confusion-lines'
import { glyphSegments, isInsideGlyph } from '@/features/screening/functions/digit-glyphs'
import { generatePlate, plateColors } from '@/features/screening/functions/generate-plate'
import type { PlateSpec } from '@/features/screening/types/plate'
import { deficiencyTypes } from '@/shared/constants/deficiency-types'
import type { Rgb } from '@/shared/types/color'

const distance = (first: Rgb, second: Rgb) =>
  Math.hypot(first.r - second.r, first.g - second.g, first.b - second.b)

const allPlates = plateSpecs.map((spec): [string, PlateSpec] => [spec.id, spec])
const redGreenPlates = allPlates.filter(([, spec]) => spec.kind !== 'demo')

describe('placas pseudoisocromáticas geradas', () => {
  it('são determinísticas para a mesma semente', () => {
    const spec = plateSpecs[1]
    if (!spec) throw new Error('sem placa')
    expect(generatePlate(spec).dots).toEqual(generatePlate(spec).dots)
  })

  it.each(allPlates)('%s tem figura e fundo suficientes dentro do círculo', (_id, spec) => {
    const plate = generatePlate(spec)
    expect(plate.dots.length).toBeGreaterThan(350)
    expect(plate.dots.filter((dot) => dot.figure).length).toBeGreaterThan(40)
    expect(plate.dots.every((dot) => Math.hypot(dot.x, dot.y) + dot.r <= 1.0001)).toBe(true)
  })

  it.each(allPlates)('%s usa somente cores dentro do gamut sRGB', (_id, spec) => {
    const colors = plateColors(spec)
    for (const factor of luminanceFactors) {
      expect(isInGamut(xyYToLinear(withLuminance(colors.figure, factor)), 0.004)).toBe(true)
      expect(isInGamut(xyYToLinear(withLuminance(colors.background, factor)), 0.004)).toBe(true)
    }
  })

  it.each(redGreenPlates)(
    '%s: figura e fundo têm a mesma luminância e se fundem para o dicromata do tipo',
    (_id, spec) => {
      if (spec.kind === 'demo') return
      const colors = plateColors(spec)
      expect(colors.figure.Y).toBeCloseTo(colors.background.Y, 10)
      const figure = xyYToRgb(colors.figure)
      const background = xyYToRgb(colors.background)
      const typical = distance(figure, background)
      const dichromat = distance(
        simulateRgb(figure, spec.kind, 1),
        simulateRgb(background, spec.kind, 1),
      )
      expect(typical).toBeGreaterThan(25)
      expect(dichromat).toBeLessThan(typical * 0.35)
    },
  )

  it('a placa de demonstração é visível também para dicromatas', () => {
    const spec = plateSpecs[0]
    if (!spec) throw new Error('sem placa')
    const colors = plateColors(spec)
    const figure = xyYToRgb(colors.figure)
    const background = xyYToRgb(colors.background)
    for (const type of deficiencyTypes) {
      expect(
        distance(simulateRgb(figure, type, 1), simulateRgb(background, type, 1)),
      ).toBeGreaterThan(60)
    }
  })

  it('desenha os dígitos em sete segmentos', () => {
    const glyph = glyphSegments('7')
    expect(glyph).toHaveLength(3)
    expect(isInsideGlyph({ x: 0, y: -0.475 }, glyph)).toBe(true)
    expect(isInsideGlyph({ x: 0, y: 0 }, glyph)).toBe(false)
  })
})

import { machadoMatrices } from '@/features/correction/constants/machado-matrices'
import {
  correctionMatrix,
  correctRgb,
  simulateRgb,
  toSkiaColorMatrix,
} from '@/features/correction/functions/daltonize'
import { simulationMatrix } from '@/features/correction/functions/simulation-matrix'
import { deficiencyTypes, type DeficiencyType } from '@/shared/constants/deficiency-types'
import { rgbToLinear } from '@/shared/functions/color-conversion'
import { identityMatrix, multiplyMatVec } from '@/shared/functions/matrix'
import type { Rgb } from '@/shared/types/color'

const red: Rgb = { r: 181, g: 51, b: 42 }
const green: Rgb = { r: 60, g: 140, b: 60 }
const blue: Rgb = { r: 50, g: 100, b: 200 }
const teal: Rgb = { r: 50, g: 150, b: 130 }

const confusableColors: Record<DeficiencyType, readonly [Rgb, Rgb]> = {
  protan: [red, green],
  deutan: [red, green],
  tritan: [blue, teal],
}

const distance = (first: Rgb, second: Rgb) =>
  Math.hypot(first.r - second.r, first.g - second.g, first.b - second.b)

describe('matrizes de Machado, Oliveira e Fernandes (2009)', () => {
  it.each(deficiencyTypes)('cada linha da tabela %s soma aproximadamente 1', (type) => {
    for (const matrix of machadoMatrices[type]) {
      for (const row of matrix) {
        expect(row[0] + row[1] + row[2]).toBeCloseTo(1, 4)
      }
    }
  })

  it('severidade zero é a identidade', () => {
    expect(simulationMatrix('deutan', 0)).toEqual(identityMatrix)
  })

  it('interpola linearmente entre severidades tabeladas', () => {
    const low = simulationMatrix('protan', 0.5)
    const high = simulationMatrix('protan', 0.6)
    expect(simulationMatrix('protan', 0.55)[0][0]).toBeCloseTo((low[0][0] + high[0][0]) / 2, 6)
  })

  it('a simulação deuteranópica aproxima vermelho e verde', () => {
    const after = distance(simulateRgb(red, 'deutan', 1), simulateRgb(green, 'deutan', 1))
    expect(after).toBeLessThan(distance(red, green) * 0.6)
  })
})

describe('correção (daltonização)', () => {
  it('intensidade zero não altera a cor', () => {
    expect(correctRgb(red, { type: 'deutan', severity: 0.5, intensity: 0 })).toEqual(red)
  })

  it('cinzas neutros não mudam com a correção', () => {
    const gray: Rgb = { r: 128, g: 128, b: 128 }
    expect(correctRgb(gray, { type: 'protan', severity: 1, intensity: 1 })).toEqual(gray)
  })

  it('perfil deutan moderado: preserva o canal R e desloca a informação perdida', () => {
    const matrix = correctionMatrix({ type: 'deutan', severity: 0.5, intensity: 0.7 })
    const original = rgbToLinear(red)
    const corrected = multiplyMatVec(matrix, original)
    expect(corrected[0]).toBeCloseTo(original[0], 6)
    expect(corrected[2]).toBeGreaterThan(original[2])
  })

  it('a intensidade escala a correção linearmente', () => {
    const full = correctionMatrix({ type: 'protan', severity: 1, intensity: 1 })
    const half = correctionMatrix({ type: 'protan', severity: 1, intensity: 0.5 })
    expect(half[1][0]).toBeCloseTo(full[1][0] / 2, 6)
  })

  it.each(deficiencyTypes)(
    'aumenta a distinção percebida entre cores confundíveis (%s)',
    (type) => {
      const profile = { type, severity: 1, intensity: 1 }
      const [first, second] = confusableColors[type]
      const before = distance(simulateRgb(first, type, 1), simulateRgb(second, type, 1))
      const after = distance(
        simulateRgb(correctRgb(first, profile), type, 1),
        simulateRgb(correctRgb(second, profile), type, 1),
      )
      expect(after).toBeGreaterThanOrEqual(before)
    },
  )

  it('gera a matriz 4x5 do Skia', () => {
    const skiaMatrix = toSkiaColorMatrix(identityMatrix)
    expect(skiaMatrix).toHaveLength(20)
    expect(skiaMatrix[0]).toBe(1)
    expect(skiaMatrix[18]).toBe(1)
  })
})

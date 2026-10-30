import { correctionMatrix, correctRgb } from '@/features/correction/functions/daltonize'
import { simulationMatrix } from '@/features/correction/functions/simulation-matrix'
import { nameColor } from '@/features/identification/functions/name-color'
import { plateSpecs } from '@/features/screening/constants/plate-specs'
import { generatePlate } from '@/features/screening/functions/generate-plate'

const profile = { type: 'deutan', severity: 0.5, intensity: 0.7 } as const
const repetitions = 5

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)] ?? 0
}

function measure(run: () => void): number {
  return median(
    Array.from({ length: repetitions }, () => {
      const start = performance.now()
      run()
      return performance.now() - start
    }),
  )
}

function perCallMicroseconds(iterations: number, call: (index: number) => unknown): number {
  const loop = () => {
    for (let index = 0; index < iterations; index += 1) call(index)
  }
  loop()
  return (measure(loop) / iterations) * 1000
}

const pixel = (index: number) => ({ r: index % 256, g: (index * 7) % 256, b: (index * 13) % 256 })

it('mede o tempo das funções de cálculo', () => {
  const iterations = 200_000
  const lines = [
    [
      'matriz de simulação interpolada (µs)',
      perCallMicroseconds(iterations, (i) => simulationMatrix('deutan', (i % 100) / 100)),
    ],
    [
      'matriz de correção (µs)',
      perCallMicroseconds(iterations, (i) =>
        correctionMatrix({ ...profile, severity: (i % 100) / 100 }),
      ),
    ],
    [
      'correção de um pixel na CPU (µs)',
      perCallMicroseconds(iterations, (i) => correctRgb(pixel(i), profile)),
    ],
    ['nome de uma cor (µs)', perCallMicroseconds(iterations, (i) => nameColor(pixel(i)))],
    [
      'correção de 1 milhão de pixels na CPU (ms)',
      measure(() => {
        for (let index = 0; index < 1_000_000; index += 1) correctRgb(pixel(index), profile)
      }),
    ],
    ...plateSpecs.map((spec): [string, number] => [
      `placa ${spec.id} (ms)`,
      measure(() => generatePlate(spec)),
    ]),
  ] as const
  process.stdout.write(
    `\n${lines.map(([label, value]) => `${label.padEnd(46)} ${value.toFixed(2)}`).join('\n')}\n`,
  )
  expect(lines.every(([, value]) => value > 0)).toBe(true)
})

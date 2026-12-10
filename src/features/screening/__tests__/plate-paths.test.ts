import { screeningPlates } from '@/features/screening/constants/screening-plates'
import { getGeneratedPlate } from '@/features/screening/functions/generate-plate'
import { plateDotPaths } from '@/features/screening/functions/plate-paths'
import type { PlateDot } from '@/features/screening/types/plate'

const dot = (x: number, y: number, r: number, fill: string): PlateDot => ({
  x,
  y,
  r,
  fill,
  figure: null,
})

describe('plateDotPaths', () => {
  it('desenha cada ponto como um círculo em coordenadas de tela', () => {
    const [path] = plateDotPaths([dot(0.5, -0.5, 0.1, '#112233')], 100, 96)
    expect(path).toEqual({
      fill: '#112233',
      d: 'M138.4 52a9.6 9.6 0 1 0 19.2 0a9.6 9.6 0 1 0 -19.2 0',
    })
  })

  it('junta os pontos da mesma cor em um único caminho', () => {
    const paths = plateDotPaths(
      [dot(0, 0, 0.1, '#AA0000'), dot(0.2, 0, 0.1, '#00AA00'), dot(-0.2, 0, 0.1, '#AA0000')],
      50,
      50,
    )
    expect(paths.map((path) => path.fill)).toEqual(['#AA0000', '#00AA00'])
    expect(paths[0]?.d.match(/M/g)).toHaveLength(2)
  })

  it('mantém todos os pontos de cada placa gerada', () => {
    for (const plate of screeningPlates) {
      if (plate.source !== 'generated') continue
      const { dots } = getGeneratedPlate(plate.spec)
      const paths = plateDotPaths(dots, 180, 176)
      const circles = paths.reduce((count, path) => count + (path.d.match(/M/g)?.length ?? 0), 0)
      expect(circles).toBe(dots.length)
      expect(paths.length).toBe(new Set(dots.map((item) => item.fill)).size)
    }
  })
})

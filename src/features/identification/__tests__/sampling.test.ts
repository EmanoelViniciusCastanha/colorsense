import {
  cellToImagePoint,
  containRect,
  describeCell,
  moveCell,
  sampleArea,
  sampleSizeFor,
  viewToImagePoint,
} from '@/features/identification/functions/sampling'

describe('amostragem no ponto tocado', () => {
  const view = { width: 300, height: 300 }
  const image = { width: 600, height: 300 }

  it('calcula a área "contain" da imagem', () => {
    expect(containRect(view, image)).toEqual({ x: 0, y: 75, width: 300, height: 150 })
  })

  it('converte o toque para coordenadas da imagem', () => {
    expect(viewToImagePoint({ x: 150, y: 150 }, view, image)).toEqual({ x: 300, y: 150 })
  })

  it('ignora toques fora da imagem', () => {
    expect(viewToImagePoint({ x: 150, y: 10 }, view, image)).toBeNull()
  })

  it('mantém o bloco 5x5 dentro da imagem nas bordas', () => {
    expect(sampleArea({ x: 0, y: 0 }, image)).toEqual({ x: 0, y: 0, width: 5, height: 5 })
    expect(sampleArea({ x: 599, y: 299 }, image)).toEqual({ x: 595, y: 295, width: 5, height: 5 })
    expect(sampleArea({ x: 100, y: 100 }, image)).toEqual({ x: 98, y: 98, width: 5, height: 5 })
  })

  it('dimensiona a amostra para cobrir 8 dp da foto exibida', () => {
    expect(sampleSizeFor(view, image)).toBe(17)
    expect(sampleSizeFor({ width: 360, height: 270 }, { width: 4000, height: 3000 })).toBe(89)
  })

  it('nunca usa amostra menor que 5 pixels, mesmo em imagens pequenas ou sem área', () => {
    expect(sampleSizeFor(view, { width: 100, height: 100 })).toBe(5)
    expect(sampleSizeFor({ width: 0, height: 0 }, image)).toBe(5)
  })

  it('mantém a amostra ampliada dentro da imagem nas bordas', () => {
    expect(sampleArea({ x: 2, y: 2 }, image, 17)).toEqual({ x: 0, y: 0, width: 17, height: 17 })
    expect(sampleArea({ x: 300, y: 150 }, image, 17)).toEqual({
      x: 292,
      y: 142,
      width: 17,
      height: 17,
    })
  })

  it('navega pela grade do modo explorar sem sair dos limites', () => {
    expect(moveCell({ column: 0, row: 0 }, 'left')).toEqual({ column: 0, row: 0 })
    expect(moveCell({ column: 4, row: 4 }, 'down')).toEqual({ column: 4, row: 5 })
    expect(cellToImagePoint({ column: 4, row: 4 }, image)).toEqual({ x: 300, y: 150 })
    expect(describeCell({ column: 4, row: 4 })).toBe('Centro da foto')
    expect(describeCell({ column: 0, row: 0 })).toBe('Parte superior, à esquerda')
  })
})

import { fitWithin } from '@/features/correction/functions/export-size'

describe('tamanho da imagem corrigida exportada', () => {
  it('reduz a foto em paisagem para caber no lado máximo, mantendo a proporção', () => {
    expect(fitWithin({ width: 4000, height: 3000 }, 2048)).toEqual({ width: 2048, height: 1536 })
  })

  it('reduz a foto em retrato pelo lado maior', () => {
    expect(fitWithin({ width: 3000, height: 4000 }, 2048)).toEqual({ width: 1536, height: 2048 })
  })

  it('não amplia imagens que já cabem', () => {
    expect(fitWithin({ width: 800, height: 600 }, 2048)).toEqual({ width: 800, height: 600 })
  })

  it('nunca gera lado com zero pixel em imagens muito alongadas', () => {
    expect(fitWithin({ width: 5000, height: 2 }, 2048)).toEqual({ width: 2048, height: 1 })
  })
})

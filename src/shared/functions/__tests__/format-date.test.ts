import { formatDate } from '@/shared/functions/format-date'

describe('formatDate', () => {
  it('formata a data em pt-BR com o mês abreviado', () => {
    expect(formatDate(new Date(2026, 11, 10, 15, 30).toISOString())).toBe('10 de dez. de 2026')
  })

  it('devolve o texto original quando a data é inválida', () => {
    expect(formatDate('ontem')).toBe('ontem')
  })
})

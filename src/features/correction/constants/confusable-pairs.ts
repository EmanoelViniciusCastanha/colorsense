export const confusablePairs = [
  { first: { name: 'Vermelho', hex: '#C0392B' }, second: { name: 'Verde', hex: '#4E8F3A' } },
  { first: { name: 'Laranja', hex: '#D9822B' }, second: { name: 'Verde-oliva', hex: '#8A9A3B' } },
  { first: { name: 'Rosa', hex: '#D98BA6' }, second: { name: 'Cinza', hex: '#9A9A9A' } },
  { first: { name: 'Roxo', hex: '#6B3FA0' }, second: { name: 'Azul', hex: '#3555B8' } },
  { first: { name: 'Marrom', hex: '#7A4E2D' }, second: { name: 'Verde-escuro', hex: '#3F5F2A' } },
  { first: { name: 'Azul', hex: '#3F7FD0' }, second: { name: 'Verde-água', hex: '#3FAF9F' } },
  { first: { name: 'Amarelo', hex: '#E7C23A' }, second: { name: 'Rosa-claro', hex: '#E9A7B8' } },
] as const

export type PreviewColumn = 'original' | 'simulated' | 'corrected'

export const previewColumns: readonly { key: PreviewColumn; label: string }[] = [
  { key: 'original', label: 'Original' },
  { key: 'simulated', label: 'Simulação' },
  { key: 'corrected', label: 'Corrigida' },
]

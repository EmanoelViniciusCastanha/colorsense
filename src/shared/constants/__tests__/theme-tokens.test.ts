import { palettes, type ColorScheme, type ColorTokens } from '@/shared/constants/theme-tokens'
import { contrastRatio, hexToRgb } from '@/shared/functions/color-conversion'

type ContrastPair = readonly [keyof ColorTokens, keyof ColorTokens, number]

const textMinimum = 4.5
const nonTextMinimum = 3

const contrastPairs: readonly ContrastPair[] = [
  ['text', 'bg', textMinimum],
  ['text', 'surface', textMinimum],
  ['text', 'surface2', textMinimum],
  ['text', 'blueTint', textMinimum],
  ['text2', 'bg', textMinimum],
  ['text2', 'surface', textMinimum],
  ['text2', 'blueTint', textMinimum],
  ['onInk', 'ink', textMinimum],
  ['onBlue', 'blue', textMinimum],
  ['onAmber', 'amber', textMinimum],
  ['amberText', 'surface', textMinimum],
  ['danger', 'surface', textMinimum],
  ['danger', 'bg', textMinimum],
  ['blue', 'surface', nonTextMinimum],
  ['blue', 'bg', nonTextMinimum],
  ['outline', 'surface', nonTextMinimum],
  ['outline', 'bg', nonTextMinimum],
]

const schemes: readonly ColorScheme[] = ['light', 'dark']

describe('contraste WCAG 2.1 AA dos tokens de cor', () => {
  const cases = schemes.flatMap((scheme) =>
    contrastPairs.map(
      ([foreground, background, minimum]) => [scheme, foreground, background, minimum] as const,
    ),
  )

  it.each(cases)('%s: %s sobre %s >= %d:1', (scheme, foreground, background, minimum) => {
    const tokens = palettes[scheme]
    const ratio = contrastRatio(hexToRgb(tokens[foreground]), hexToRgb(tokens[background]))
    expect(ratio).toBeGreaterThanOrEqual(minimum)
  })
})

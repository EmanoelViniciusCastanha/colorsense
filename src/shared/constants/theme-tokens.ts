import type { TextStyle } from 'react-native'

export type ColorTokens = {
  readonly bg: string
  readonly surface: string
  readonly surface2: string
  readonly line: string
  readonly outline: string
  readonly text: string
  readonly text2: string
  readonly ink: string
  readonly onInk: string
  readonly blue: string
  readonly onBlue: string
  readonly blueTint: string
  readonly amber: string
  readonly onAmber: string
  readonly amberText: string
  readonly danger: string
}

export type ColorScheme = 'light' | 'dark'

export const palettes: Record<ColorScheme, ColorTokens> = {
  light: {
    bg: '#F4F2ED',
    surface: '#FBFAF7',
    surface2: '#EAE7E0',
    line: '#D9D5CC',
    outline: '#857F73',
    text: '#161513',
    text2: '#55524B',
    ink: '#161513',
    onInk: '#FBFAF7',
    blue: '#1B4F9C',
    onBlue: '#FBFAF7',
    blueTint: '#E4EAF3',
    amber: '#E9A23B',
    onAmber: '#161513',
    amberText: '#9A5205',
    danger: '#A1173E',
  },
  dark: {
    bg: '#121110',
    surface: '#1B1A18',
    surface2: '#262421',
    line: '#34312D',
    outline: '#8C877D',
    text: '#EEEAE2',
    text2: '#B5AFA4',
    ink: '#EEEAE2',
    onInk: '#121110',
    blue: '#5DA9E9',
    onBlue: '#121110',
    blueTint: '#1E2A35',
    amber: '#F0AE45',
    onAmber: '#121110',
    amberText: '#F0AE45',
    danger: '#FF8FA3',
  },
}

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 28,
} as const

export const radius = {
  photo: 4,
  chip: 6,
  thumb: 8,
  control: 10,
  card: 12,
  cardLg: 14,
} as const

export const border = {
  hairline: 1,
  control: 1.5,
  focus: 2,
  selected: 2.5,
} as const

export const touchTarget = 48
export const buttonHeight = 56
export const contentMaxWidth = 600
export const maxFontScale = 2

export const fonts = {
  regular: 'AtkinsonHyperlegible_400Regular',
  bold: 'AtkinsonHyperlegible_700Bold',
  mono: 'IBMPlexMono_400Regular',
  monoMedium: 'IBMPlexMono_500Medium',
} as const

export type TypeVariant =
  | 'colorName'
  | 'display'
  | 'title1'
  | 'title2'
  | 'section'
  | 'bodyStrong'
  | 'body'
  | 'label'
  | 'code'
  | 'meta'
  | 'metaStrong'
  | 'tab'

export const typography: Record<TypeVariant, TextStyle> = {
  colorName: { fontFamily: fonts.bold, fontSize: 40, lineHeight: 44, letterSpacing: -0.6 },
  display: { fontFamily: fonts.bold, fontSize: 38, lineHeight: 42 },
  title1: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 36 },
  title2: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 30 },
  section: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26 },
  bodyStrong: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 23 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  label: {
    fontFamily: fonts.monoMedium,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  code: { fontFamily: fonts.mono, fontSize: 15, lineHeight: 22 },
  meta: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 21 },
  metaStrong: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 21 },
  tab: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 18 },
}
